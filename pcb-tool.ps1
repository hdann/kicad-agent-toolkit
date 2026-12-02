#Requires -Version 7.2
param(
    [Parameter(Mandatory, Position = 0)]
    [ValidateSet('doctor', 'check')]
    [string]$Command,
    [string]$Project,
    [string]$ReportDirectory = '.pcb-reports'
)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$catalog = Get-Content -LiteralPath "$PSScriptRoot/tools.lock.json" -Raw | ConvertFrom-Json
$cli = (Get-Command kicad-cli -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1).Source
if (-not $cli) {
    $candidate = Join-Path $env:ProgramFiles 'KiCad/10.0/bin/kicad-cli.exe'
    if (Test-Path -LiteralPath $candidate -PathType Leaf) { $cli = $candidate }
}

try {
    $version = if ($cli) { & $cli version | Select-Object -Last 1 }
    if ($Command -eq 'doctor') {
        [ordered]@{
            kicadCli = $cli
            kicadVersion = $version
            ready = [bool]($version -match '^10\.')
            optionalTools = @($catalog.tools | Where-Object command | ForEach-Object {
                @{ name = $_.name; onPath = [bool](Get-Command $_.command -ErrorAction SilentlyContinue) }
            })
        } | ConvertTo-Json -Depth 4
        if ($version -match '^10\.') { exit 0 }
        exit 2
    }

    if ($version -notmatch '^10\.') { throw 'KiCad CLI 10 is required. Run doctor for details.' }
    if (-not $Project) { throw 'Specify -Project with a .kicad_pro path or a directory.' }
    $projectItem = Get-Item -LiteralPath $Project
    if ($projectItem.PSIsContainer) {
        $projects = @(Get-ChildItem -LiteralPath $projectItem.FullName -File -Filter '*.kicad_pro')
        if ($projects.Count -ne 1) { throw 'Specify the exact .kicad_pro file when the directory does not have exactly one project.' }
        $projectItem = $projects[0]
    }
    if ($projectItem.Extension -ne '.kicad_pro') { throw 'Expected a .kicad_pro file.' }

    $stem = Join-Path $projectItem.DirectoryName $projectItem.BaseName
    foreach ($path in "$stem.kicad_sch", "$stem.kicad_pcb") {
        if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { throw "Missing input: $path" }
    }
    $run = Join-Path $ReportDirectory ([guid]::NewGuid().ToString('N'))
    $reportPath = (New-Item -ItemType Directory -Path $run).FullName
    & $cli sch erc --format json --severity-all --exit-code-violations --output "$reportPath/erc.json" "$stem.kicad_sch" | Out-Host
    $erc = $LASTEXITCODE
    & $cli pcb drc --format json --severity-all --schematic-parity --refill-zones --exit-code-violations --output "$reportPath/drc.json" "$stem.kicad_pcb" | Out-Host
    $drc = $LASTEXITCODE
    @{ project = $projectItem.FullName; reports = $reportPath; erc = $erc; drc = $drc } | ConvertTo-Json
    if ($erc -notin 0, 5 -or $drc -notin 0, 5) { exit 2 }
    foreach ($report in 'erc.json', 'drc.json') {
        Get-Content -LiteralPath (Join-Path $reportPath $report) -Raw | ConvertFrom-Json | Out-Null
    }
    if ($erc -eq 5 -or $drc -eq 5) { exit 5 }
    exit 0
} catch {
    [Console]::Error.WriteLine($_.Exception.Message)
    exit 2
}
