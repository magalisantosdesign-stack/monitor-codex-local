using System;
using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

// No desktop discovery, process-name matching, PID cleanup file or taskkill.
// PROC_THREAD_ATTRIBUTE_JOB_LIST assigns ownership atomically at creation.
public static class CodexMonitorOwnedProcess {
 [StructLayout(LayoutKind.Sequential)] struct STARTUPINFO {
  public int cb; public IntPtr reserved,desktop,title; public int x,y,xSize,ySize,xCount,yCount,fill,flags;
  public short show,reservedSize; public IntPtr reserved2,input,output,error;
 }
 [StructLayout(LayoutKind.Sequential)] struct STARTUPINFOEX { public STARTUPINFO info; public IntPtr attributes; }
 [StructLayout(LayoutKind.Sequential)] struct PROCESS_INFORMATION { public IntPtr process,thread; public uint pid,tid; }
 [StructLayout(LayoutKind.Sequential)] struct BASIC_LIMITS {
  public long processTime,jobTime; public uint flags; public UIntPtr minWorking,maxWorking; public uint activeLimit;
  public UIntPtr affinity; public uint priority,scheduling;
 }
 [StructLayout(LayoutKind.Sequential)] struct IO_COUNTERS { public ulong readOps,writeOps,otherOps,readBytes,writeBytes,otherBytes; }
 [StructLayout(LayoutKind.Sequential)] struct EXTENDED_LIMITS {
  public BASIC_LIMITS basic; public IO_COUNTERS io; public UIntPtr processMemory,jobMemory,peakProcess,peakJob;
 }
 [StructLayout(LayoutKind.Sequential)] struct ACCOUNTING {
  public long userTime,kernelTime,periodUser,periodKernel; public uint faults,total,active,terminated;
 }
 [DllImport("kernel32.dll",SetLastError=true)] static extern IntPtr CreateJobObject(IntPtr attributes,string name);
 [DllImport("kernel32.dll",SetLastError=true)] static extern bool SetInformationJobObject(IntPtr job,int type,ref EXTENDED_LIMITS value,uint length);
 [DllImport("kernel32.dll",SetLastError=true)] static extern bool QueryInformationJobObject(IntPtr job,int type,out ACCOUNTING value,uint length,IntPtr returned);
 [DllImport("kernel32.dll",SetLastError=true)] static extern bool TerminateJobObject(IntPtr job,uint code);
 [DllImport("kernel32.dll")] static extern IntPtr GetCurrentProcess();
 [DllImport("kernel32.dll")] static extern IntPtr GetStdHandle(int type);
 [DllImport("kernel32.dll",SetLastError=true)] static extern IntPtr OpenProcess(uint access,bool inherit,int pid);
 [DllImport("kernel32.dll",SetLastError=true)] static extern bool DuplicateHandle(IntPtr sourceProcess,IntPtr source,IntPtr targetProcess,out IntPtr target,uint access,bool inherit,uint options);
 [DllImport("kernel32.dll",SetLastError=true)] static extern bool InitializeProcThreadAttributeList(IntPtr list,int count,uint flags,ref IntPtr size);
 [DllImport("kernel32.dll",SetLastError=true)] static extern bool UpdateProcThreadAttribute(IntPtr list,uint flags,IntPtr attribute,IntPtr value,IntPtr size,IntPtr previous,IntPtr returned);
 [DllImport("kernel32.dll")] static extern void DeleteProcThreadAttributeList(IntPtr list);
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)] static extern bool CreateProcess(string application,StringBuilder command,IntPtr processAttributes,IntPtr threadAttributes,bool inherit,uint flags,IntPtr environment,string cwd,ref STARTUPINFOEX startup,out PROCESS_INFORMATION process);
 [DllImport("kernel32.dll",SetLastError=true)] static extern uint WaitForMultipleObjects(uint count,IntPtr[] handles,bool all,uint milliseconds);
 [DllImport("kernel32.dll",SetLastError=true)] static extern uint WaitForSingleObject(IntPtr handle,uint milliseconds);
 [DllImport("kernel32.dll",SetLastError=true)] static extern bool GetExitCodeProcess(IntPtr process,out uint code);
 [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr handle);
 static void Check(bool ok){if(!ok)throw new Win32Exception(Marshal.GetLastWin32Error());}
 static string Quote(string value){
  var text=new StringBuilder("\"");int slashes=0;
  foreach(char c in value){if(c=='\\'){slashes++;continue;}if(c=='\"'){text.Append('\\',slashes*2+1);text.Append(c);}else{text.Append('\\',slashes);text.Append(c);}slashes=0;}
  return text.Append('\\',slashes*2).Append('"').ToString();
 }
 public static int Run(string executable,string[] arguments,int ownerPid,string cwd){
  IntPtr job=IntPtr.Zero,owner=IntPtr.Zero,attributes=IntPtr.Zero,jobValue=IntPtr.Zero,handleValues=IntPtr.Zero;
  IntPtr[] streams=new IntPtr[3]; PROCESS_INFORMATION process=new PROCESS_INFORMATION();bool initialized=false;
  try{
   owner=OpenProcess(0x00100000,false,ownerPid);Check(owner!=IntPtr.Zero);
   if(WaitForSingleObject(owner,0)!=258)return 71;
   job=CreateJobObject(IntPtr.Zero,null);Check(job!=IntPtr.Zero);
   var limits=new EXTENDED_LIMITS();limits.basic.flags=0x00002000;
   Check(SetInformationJobObject(job,9,ref limits,(uint)Marshal.SizeOf(typeof(EXTENDED_LIMITS))));
   var startup=new STARTUPINFOEX();startup.info.cb=Marshal.SizeOf(typeof(STARTUPINFOEX));startup.info.flags=0x00000100;
   var current=GetCurrentProcess();
   for(int i=0;i<3;i++)Check(DuplicateHandle(current,GetStdHandle(-10-i),current,out streams[i],0,true,2));
   startup.info.input=streams[0];startup.info.output=streams[1];startup.info.error=streams[2];
   IntPtr size=IntPtr.Zero;InitializeProcThreadAttributeList(IntPtr.Zero,2,0,ref size);
   attributes=Marshal.AllocHGlobal(size);Check(InitializeProcThreadAttributeList(attributes,2,0,ref size));initialized=true;
   jobValue=Marshal.AllocHGlobal(IntPtr.Size);Marshal.WriteIntPtr(jobValue,job);
   Check(UpdateProcThreadAttribute(attributes,0,new IntPtr(0x0002000D),jobValue,new IntPtr(IntPtr.Size),IntPtr.Zero,IntPtr.Zero));
   handleValues=Marshal.AllocHGlobal(3*IntPtr.Size);for(int i=0;i<3;i++)Marshal.WriteIntPtr(handleValues,i*IntPtr.Size,streams[i]);
   Check(UpdateProcThreadAttribute(attributes,0,new IntPtr(0x00020002),handleValues,new IntPtr(3*IntPtr.Size),IntPtr.Zero,IntPtr.Zero));
   startup.attributes=attributes;
   var command=new StringBuilder(Quote(executable));foreach(var argument in arguments)command.Append(' ').Append(Quote(argument));
   Check(CreateProcess(executable,command,IntPtr.Zero,IntPtr.Zero,true,0x08080000,IntPtr.Zero,cwd,ref startup,out process));
   // Remove the wrapper's copies so it cannot keep the pipes artificially open.
   foreach(var stream in streams)CloseHandle(stream);streams=new IntPtr[3];
   uint result=WaitForMultipleObjects(2,new IntPtr[]{process.process,owner},false,0xFFFFFFFF);
   if(result>1)throw new Win32Exception(Marshal.GetLastWin32Error());
   uint code=71;if(result==0)Check(GetExitCodeProcess(process.process,out code));
   Check(TerminateJobObject(job,0));
   for(int i=0;i<200;i++){
    ACCOUNTING accounting;Check(QueryInformationJobObject(job,1,out accounting,(uint)Marshal.SizeOf(typeof(ACCOUNTING)),IntPtr.Zero));
    if(accounting.active==0)return (int)code;Thread.Sleep(10);
   }
   return 72;
  } finally{
   if(job!=IntPtr.Zero){TerminateJobObject(job,0);CloseHandle(job);}
   if(process.thread!=IntPtr.Zero)CloseHandle(process.thread);if(process.process!=IntPtr.Zero)CloseHandle(process.process);
   if(owner!=IntPtr.Zero)CloseHandle(owner);foreach(var stream in streams)if(stream!=IntPtr.Zero)CloseHandle(stream);
   if(initialized)DeleteProcThreadAttributeList(attributes);if(attributes!=IntPtr.Zero)Marshal.FreeHGlobal(attributes);
   if(jobValue!=IntPtr.Zero)Marshal.FreeHGlobal(jobValue);if(handleValues!=IntPtr.Zero)Marshal.FreeHGlobal(handleValues);
  }
 }
}
