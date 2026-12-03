import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

// Each Windows worker owns an unnamed Job Object, never the desktop app.
// Closing/killing the worker or its Node owner closes the whole private tree.
export function spawnOwnedProcess(executable,args,options={}){
 if(process.platform!=='win32')return spawn(executable,args,options);
 const env={...(options.env||process.env)};
 for(const key of ['CODEX_APP_TOOLS_PIPE_PATH','CODEX_SESSION_ID','CODEX_THREAD_ID','CODEX_TOOL_CALL_ID','CODEX_INTERNAL_ORIGINATOR_OVERRIDE'])delete env[key];
 Object.assign(env,{MONITOR_JOB_SOURCE:fileURLToPath(new URL('./windows-owned-process.cs',import.meta.url)),MONITOR_JOB_EXE:executable,MONITOR_JOB_ARGS:Buffer.from(JSON.stringify(args)).toString('base64'),MONITOR_JOB_OWNER:String(process.pid),MONITOR_JOB_CWD:options.cwd||process.cwd(),MONITOR_JOB_DESKTOP:options.requireDesktop?'1':'0',MONITOR_JOB_LIFETIME:String(Number.isSafeInteger(options.lifetimePid)&&options.lifetimePid>0?options.lifetimePid:0)});
 const command='$ErrorActionPreference="Stop";try{Add-Type -LiteralPath $env:MONITOR_JOB_SOURCE;$arguments=ConvertFrom-Json -InputObject ([Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($env:MONITOR_JOB_ARGS)));exit [CodexMonitorOwnedProcess]::Run($env:MONITOR_JOB_EXE,[string[]]$arguments,[int]$env:MONITOR_JOB_OWNER,$env:MONITOR_JOB_CWD,($env:MONITOR_JOB_DESKTOP -eq "1"),[int]$env:MONITOR_JOB_LIFETIME)}catch{[Console]::Error.WriteLine("OWNED_PROCESS_UNAVAILABLE");exit 70}';
 return spawn(join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe'),['-NoLogo','-NoProfile','-NonInteractive','-Command',command],{...options,env,windowsHide:true,detached:false});
}
