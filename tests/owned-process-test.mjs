import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnOwnedProcess} from '../src/owned-process.mjs';
import {queryAccountTokens,createTokenReader} from '../src/tokens.mjs';
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const alive=pid=>{try{process.kill(pid,0);return true;}catch{return false;}};
const shell=join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe');
const fixture=`$ErrorActionPreference='Stop'
$child=Start-Process -FilePath $env:FIXTURE_NODE -ArgumentList @(('"'+$env:FIXTURE_LOOP+'"'),('"'+$env:FIXTURE_READY+'"')) -WindowStyle Hidden -PassThru
[IO.File]::WriteAllText($env:FIXTURE_PIDS,(@{root=$PID;descendant=$child.Id}|ConvertTo-Json -Compress))
while(-not (Test-Path -LiteralPath $env:FIXTURE_READY)){Start-Sleep -Milliseconds 20}
while($null -ne ($line=[Console]::ReadLine())){
 $message=$line|ConvertFrom-Json
 if($env:FIXTURE_MODE -eq 'hang'){continue}
 if($null -ne $message.id){$result=if($message.method -eq 'initialize'){@{}}else{@{summary=@{lifetimeTokens=42};dailyUsageBuckets=@()}};[Console]::WriteLine((@{id=$message.id;result=$result}|ConvertTo-Json -Compress -Depth 4))}
}
`;
const fixtureArgs=['-NoLogo','-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(fixture,'utf16le').toString('base64')];
async function fixturePaths(){
 const folder=await mkdtemp(join(tmpdir(),'monitor-owned-test-')),loop=join(folder,'loop.mjs'),ready=join(folder,'ready'),pids=join(folder,'pids.json');
 await writeFile(loop,"import {writeFileSync} from 'node:fs';writeFileSync(process.argv[2],'ready');setInterval(()=>{},1000);");
 return {folder,pids,env:{...process.env,FIXTURE_NODE:process.execPath,FIXTURE_LOOP:loop,FIXTURE_READY:ready,FIXTURE_PIDS:pids}};
}
async function waitPids(file,requireAlive=true){for(let i=0;i<400;i++){try{const pids=JSON.parse(await readFile(file,'utf8'));if(Number.isInteger(pids.root)&&Number.isInteger(pids.descendant)&&(!requireAlive||alive(pids.root)&&alive(pids.descendant)))return pids;}catch{}await delay(25);}throw Error('Fixture did not start');}
async function assertGone(pids){for(let i=0;i<100;i++){if(Object.values(pids).every(pid=>!alive(pid)))return;await delay(25);}assert.fail('Owned fixture process survived cleanup');}
async function cleanup(paths,pids){if(!pids)try{pids=JSON.parse(await readFile(paths.pids,'utf8'));}catch{}for(const pid of Object.values(pids||{}))try{process.kill(pid);}catch{}await rm(paths.folder,{recursive:true,force:true});}

test('Windows owned query closes native root and descendants after success, timeout and abort',{skip:process.platform!=='win32',timeout:60000},async()=>{
 const sentinel=spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{windowsHide:true,stdio:'ignore'});
 try{for(const mode of ['success','timeout','abort']){
  const paths=await fixturePaths();let pids,worker;
  try{
   const abort=new AbortController();
   const query=queryAccountTokens({executable:process.execPath,codexHome:paths.folder,timeoutMs:mode==='timeout'?8000:15000,signal:abort.signal,spawnProcess:(_exe,_args,options)=>{worker=spawnOwnedProcess(shell,fixtureArgs,{...options,requireDesktop:false,env:{...options.env,...paths.env,FIXTURE_MODE:mode==='success'?'normal':'hang'}});return worker;}});
   // Attach rejection handling immediately, before waiting for the fixture.
   const outcome=query.then(value=>({value}),error=>({error}));
   pids=await waitPids(paths.pids,mode!=='success');if(mode==='abort')abort.abort();
   const result=await outcome;
   if(mode==='success')assert.equal(result.value?.lifetimeTokens,42);else assert.ok(result.error);
   await assertGone(pids);assert.ok(alive(sentinel.pid),'Unrelated process must stay running');
  }finally{worker?.kill();await cleanup(paths,pids);}
 }}finally{sentinel.kill();}
});

test('Windows private tree ends if its wrapper is killed',{skip:process.platform!=='win32',timeout:20000},async()=>{
 const paths=await fixturePaths();let pids,worker;
 try{worker=spawnOwnedProcess(shell,fixtureArgs,{env:paths.env,windowsHide:true,stdio:['pipe','pipe','pipe']});worker.stderr.resume();worker.stdout.resume();pids=await waitPids(paths.pids);worker.kill();await assertGone(pids);}
 finally{worker?.kill();await cleanup(paths,pids);}
});

test('Windows private tree ends if its Node owner exits unexpectedly',{skip:process.platform!=='win32',timeout:20000},async()=>{
 const paths=await fixturePaths(),ownerScript=join(paths.folder,'owner.mjs');let pids,owner;
 try{
  await writeFile(ownerScript,`import {spawnOwnedProcess} from ${JSON.stringify(new URL('../src/owned-process.mjs',import.meta.url).href)};const worker=spawnOwnedProcess(${JSON.stringify(shell)},${JSON.stringify(fixtureArgs)},{env:process.env,windowsHide:true,stdio:['pipe','pipe','pipe']});worker.stdout.resume();worker.stderr.resume();setInterval(()=>{},1000);`);
  owner=spawn(process.execPath,[ownerScript],{env:paths.env,windowsHide:true,stdio:'ignore'});pids=await waitPids(paths.pids);owner.kill();await assertGone(pids);
 }finally{owner?.kill();await cleanup(paths,pids);}
});

test('Reader stop cancels an in-flight query and waits for its private tree',{skip:process.platform!=='win32',timeout:20000},async()=>{
 const paths=await fixturePaths();let pids,worker;
 const reader=createTokenReader({codexHome:paths.folder,ids:()=>[],linkedRead:async()=>[],accountRead:options=>queryAccountTokens({...options,executable:process.execPath,spawnProcess:(_exe,_args,spawnOptions)=>{worker=spawnOwnedProcess(shell,fixtureArgs,{...spawnOptions,requireDesktop:false,env:{...paths.env,FIXTURE_MODE:'hang'}});return worker;}})});
 try{const reading=reader();pids=await waitPids(paths.pids);await reader.stop();await reading;await assertGone(pids);await assert.rejects(reader());}
 finally{worker?.kill();await cleanup(paths,pids);}
});

test('Closing the watched desktop cancels its query while the monitor remains alive and can reconnect',{skip:process.platform!=='win32',timeout:30000},async()=>{
 const paths=await fixturePaths();let pids,worker,desktop;
 let currentMode='normal';
 const reader=createTokenReader({codexHome:paths.folder,cacheMs:0,ids:()=>[],linkedRead:async()=>[],accountRead:options=>queryAccountTokens({...options,executable:process.execPath,spawnProcess:(_exe,_args,spawnOptions)=>{
  worker=spawnOwnedProcess(shell,fixtureArgs,{...spawnOptions,requireDesktop:false,lifetimePid:desktop.pid,env:{...paths.env,FIXTURE_MODE:currentMode}});return worker;
 }})});
 try{
  desktop=spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{windowsHide:true,stdio:'ignore'});
  const before=await reader();assert.equal(before.account.lifetimeTokens,42);currentMode='hang';
  const previous=JSON.parse(await readFile(paths.pids,'utf8'));await assertGone(previous);await rm(paths.pids);
  const reading=reader();pids=await waitPids(paths.pids);desktop.kill();const paused=await reading;
  assert.equal(paused.account.confirmed,false);assert.equal(paused.account.reason,'desktop_not_ready');assert.equal(paused.account.lifetimeTokens,42);assert.equal(paused.account.at,before.account.at);await assertGone(pids);
  // No stop/restart of the reader: the application stayed open throughout.
  desktop=spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{windowsHide:true,stdio:'ignore'});currentMode='normal';
  const resumed=await reader();assert.equal(resumed.account.confirmed,true);assert.equal(resumed.account.lifetimeTokens,42);
  pids=JSON.parse(await readFile(paths.pids,'utf8'));await assertGone(pids);assert.ok(alive(desktop.pid),'Reconnected desktop is never terminated by the monitor');
 }finally{desktop?.kill();worker?.kill();await reader.stop();await cleanup(paths,pids);}
});

test('An already closed desktop cannot start a new auxiliary process',{skip:process.platform!=='win32',timeout:15000},async()=>{
 const paths=await fixturePaths(),desktop=spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{windowsHide:true,stdio:'ignore'});let worker;
 try{
  const exited=new Promise(resolve=>desktop.once('exit',resolve));desktop.kill();await exited;
  worker=spawnOwnedProcess(shell,fixtureArgs,{lifetimePid:desktop.pid,env:paths.env,windowsHide:true,stdio:['pipe','pipe','pipe']});worker.stderr.resume();worker.stdout.resume();
  const code=await new Promise((resolve,reject)=>{worker.once('exit',resolve);worker.once('error',reject);});assert.equal(code,73);await assert.rejects(readFile(paths.pids,'utf8'),{code:'ENOENT'});
 }finally{desktop.kill();worker?.kill();await cleanup(paths);}
});
