# Tep chi dung chu ASCII (khong dau): PowerShell 5.1 doc tep khong BOM theo bang ma ANSI, chu co dau se vo.
# P17 - bieu tuong tram in o khay dong ho Windows. Bo cai (cai_tram_in.cmd) dat loi tat vao Startup de chay moi lan bat may.
# Giai khoa tram (DPAPI - chi dung tai khoan Windows nay doc duoc) -> khoi dong node tram_in.js an, dua khoa qua stdin (khong qua
# dong lenh / bien moi truong). Doc trang_thai.json moi 3 giay: xanh = chay, vang = mat mang, do = khoa sai / may in loi.
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$Thu = Split-Path -Parent $MyInvocation.MyCommand.Path
$Cfg = Get-Content (Join-Path $Thu 'pos.txt') -Raw
$Pos = $Cfg.Trim()
$Du = Join-Path $Thu 'du_lieu'
$TepTT = Join-Path $Du 'trang_thai.json'

function Mo-Tram {
  $an = Get-Content (Join-Path $Thu 'khoa.txt') -Raw | ConvertTo-SecureString
  $khoa = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($an))
  $pi = New-Object System.Diagnostics.ProcessStartInfo
  $pi.FileName = Join-Path $Thu 'node.exe'
  $pi.Arguments = '"' + (Join-Path $Thu 'tram_in.js') + '" "' + $Pos + '" "' + $Du + '"'
  $pi.UseShellExecute = $false
  $pi.CreateNoWindow = $true
  $pi.RedirectStandardInput = $true
  $p = [System.Diagnostics.Process]::Start($pi)
  $p.StandardInput.WriteLine($khoa)
  $p.StandardInput.Close()
  return $p
}

# Tat ca CAY tien trinh (node + Edge an): Kill() chi tat node, Edge an se song sot.
function Dung-Tram {
  if (-not $script:Tram.HasExited) { & taskkill.exe /PID $script:Tram.Id /T /F | Out-Null }
}

$Tram = Mo-Tram
$Khay = New-Object System.Windows.Forms.NotifyIcon
$Khay.Visible = $true
$Menu = New-Object System.Windows.Forms.ContextMenuStrip
[void]$Menu.Items.Add('Mo man Tram in', $null, { Start-Process ($Pos + '/tram-in') })
[void]$Menu.Items.Add('Khoi dong lai tram', $null, { Dung-Tram ; $script:Tram = Mo-Tram })
[void]$Menu.Items.Add('Tat tram in', $null, { Dung-Tram ; $Khay.Visible = $false ; [System.Windows.Forms.Application]::Exit() })
$Khay.ContextMenuStrip = $Menu

function Ve-Cham($mau) {
  $b = New-Object System.Drawing.Bitmap 16, 16
  $g = [System.Drawing.Graphics]::FromImage($b)
  $g.FillEllipse((New-Object System.Drawing.SolidBrush $mau), 1, 1, 14, 14)
  $g.Dispose()
  return [System.Drawing.Icon]::FromHandle($b.GetHicon())
}
$Xanh = Ve-Cham ([System.Drawing.Color]::SeaGreen)
$Vang = Ve-Cham ([System.Drawing.Color]::Goldenrod)
$Do = Ve-Cham ([System.Drawing.Color]::Firebrick)

$Hen = New-Object System.Windows.Forms.Timer
$Hen.Interval = 3000
$Hen.Add_Tick({
  if ($script:Tram.HasExited) { $script:Tram = Mo-Tram }       # node tat ngang -> bat lai (lenh dang in do: may chu tu bao LOI, khong in lai)
  $chu = 'Tram in: dang khoi dong'
  $icon = $Vang
  try {
    $tt = Get-Content $TepTT -Raw | ConvertFrom-Json
    $mayLoi = @($tt.may.PSObject.Properties | Where-Object { $_.Value -ne 'san_sang' } | ForEach-Object { $_.Name + ': ' + $_.Value })
    if ($tt.tram -eq 'khoa_sai') { $icon = $Do ; $chu = 'Khoa tram sai / da thu hoi - cai lai' }
    elseif ($tt.tram -eq 'mat_mang') { $icon = $Vang ; $chu = 'Mat mang toi POS' }
    elseif ($mayLoi.Count) { $icon = $Do ; $chu = 'May in: ' + ($mayLoi -join ', ') }
    elseif ($tt.tram -eq 'chay') { $icon = $Xanh ; $chu = 'Tram in dang chay' }
  } catch {}
  $Khay.Icon = $icon
  $Khay.Text = $chu.Substring(0, [Math]::Min(63, $chu.Length))
})
$Hen.Start()
$Khay.Icon = $Vang
$Khay.Text = 'Tram in: dang khoi dong'
[System.Windows.Forms.Application]::Run()
