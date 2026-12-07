@echo off
rem P17 - bo cai tram in (chu quan tai tu man Tram in, bam dup tren may Windows o quay). Dia chi POS do may chu dien vao luc tai.
rem 1) tai node.exe tu nodejs.org + kiem SHA-256 voi SHASUMS256.txt cung trang  2) tai tep tram tu POS  3) hoi khoa tram MOT lan,
rem luu ma hoa DPAPI  4) dat loi tat vao Startup  5) chay khay. Khong cai thu vien nao, dung Edge co san cua Windows.
setlocal
set "POS={{POS}}"
set "NODE_BAN=v22.12.0"
set "DICH=%LOCALAPPDATA%\TramInTuQuyDuong"

echo Dang cai tram in vao %DICH% ...
if not exist "%DICH%" mkdir "%DICH%"
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference='Stop'; $d=$env:DICH; [Net.ServicePointManager]::SecurityProtocol='Tls12';" ^
  "$goc='https://nodejs.org/dist/'+$env:NODE_BAN+'/';" ^
  "Invoke-WebRequest ($goc+'win-x64/node.exe') -OutFile (Join-Path $d 'node.exe') -UseBasicParsing;" ^
  "$tong=(Invoke-WebRequest ($goc+'SHASUMS256.txt') -UseBasicParsing).Content;" ^
  "$dung=(($tong -split \"`n\") | Where-Object { $_ -match ' win-x64/node.exe$' }) -replace ' .*','';" ^
  "$that=(Get-FileHash (Join-Path $d 'node.exe') -Algorithm SHA256).Hash.ToLower();" ^
  "if (-not $dung -or $dung.Trim().ToLower() -ne $that) { Remove-Item (Join-Path $d 'node.exe'); throw 'node.exe SAI ma bam - khong cai' };" ^
  "foreach ($t in 'tram_in.js','ve.js','may_in.js','tim_may.js','khay.ps1') { Invoke-WebRequest ($env:POS+'/api/pos/in/tep/'+$t) -OutFile (Join-Path $d $t) -UseBasicParsing };" ^
  "Set-Content (Join-Path $d 'pos.txt') $env:POS -Encoding ASCII;" ^
  "if (-not (Test-Path (Join-Path $d 'khoa.txt'))) { $k=Read-Host 'Dan khoa tram (man Tram in, chu quan tao)' -AsSecureString; ConvertFrom-SecureString $k | Set-Content (Join-Path $d 'khoa.txt') -NoNewline };" ^
  "& powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $d 'khay.ps1') -KiemKhoa; if ($LASTEXITCODE -ne 0) { Remove-Item (Join-Path $d 'khoa.txt') -ErrorAction SilentlyContinue; Write-Host 'CAI KHONG THANH CONG - khoa khong doc lai duoc'; throw 'khoa khong doc lai duoc' };" ^
  "$w=New-Object -ComObject WScript.Shell; $l=$w.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Startup')) 'Tram in.lnk'));" ^
  "$l.TargetPath='powershell.exe'; $l.Arguments='-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File \"'+(Join-Path $d 'khay.ps1')+'\"'; $l.WindowStyle=7; $l.Save();" ^
  "Start-Process powershell.exe -WindowStyle Hidden -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File',(Join-Path $d 'khay.ps1')"
if errorlevel 1 (
  echo.
  echo CAI KHONG THANH CONG - chup man hinh nay gui cho nguoi ho tro.
  pause
  exit /b 1
)
echo.
echo Xong. Bieu tuong tram in o goc phai thanh tac vu (xanh = dang chay). Muon doi khoa: xoa tep khoa.txt trong %DICH% roi cai lai.
pause
