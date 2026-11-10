param()
New-Item -ItemType Directory -Force -Path 'design/liquid' | Out-Null
New-Item -ItemType Directory -Force -Path 'design/classic' | Out-Null
New-Item -ItemType Directory -Force -Path 'design/motion' | Out-Null

Add-Type -AssemblyName System.IO.Compression.FileSystem

# Extract liquid from stitch (8)
$zip8Path = 'C:\Users\azizb\Downloads\stitch_kadr_cinema_streaming_app (8).zip'
if (Test-Path $zip8Path) {
    $zip8 = [System.IO.Compression.ZipFile]::OpenRead($zip8Path)
    foreach ($entry in $zip8.Entries) {
        if ($entry.Name -eq 'code.html') {
            [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, (Resolve-Path 'design/liquid').Path + '\code.html', $true)
        }
        if ($entry.Name -eq 'DESIGN.md') {
            [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, (Resolve-Path 'design/liquid').Path + '\DESIGN.md', $true)
        }
        if ($entry.Name -eq 'screen.png') {
            [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, (Resolve-Path 'design/liquid').Path + '\screen-qidiruv.png', $true)
        }
    }
    $zip8.Dispose()
    Write-Host "Extracted liquid from $zip8Path"
}

# Extract classic from stitch (2)
$zip2Path = 'C:\Users\azizb\Downloads\stitch_kadr_cinema_streaming_app (2).zip'
if (Test-Path $zip2Path) {
    $zip2 = [System.IO.Compression.ZipFile]::OpenRead($zip2Path)
    foreach ($entry in $zip2.Entries) {
        if ($entry.Name -eq 'code.html') {
            [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, (Resolve-Path 'design/classic').Path + '\stitch-code.html', $true)
        }
        if ($entry.Name -eq 'DESIGN.md') {
            [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, (Resolve-Path 'design/classic').Path + '\DESIGN.md', $true)
        }
        if ($entry.Name -eq 'screen.png') {
            [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, (Resolve-Path 'design/classic').Path + '\screen.png', $true)
        }
    }
    $zip2.Dispose()
    Write-Host "Extracted classic from $zip2Path"
}

