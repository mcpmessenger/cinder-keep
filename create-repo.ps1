$ErrorActionPreference = 'Stop'
$credLines = "protocol=https`nhost=github.com`n`n" | git credential fill
$pass = ($credLines | Select-String '^password=(.*)$').Matches[0].Groups[1].Value
if (-not $pass) { Write-Output 'NO_CREDENTIAL'; exit 1 }
$headers = @{ Authorization = "Bearer $pass"; Accept = 'application/vnd.github+json' }
$body = @{ name = 'cinder-keep'; private = $true; description = 'Cinder Keep - single-file HeroQuest-style dungeon crawler' } | ConvertTo-Json
try {
  $r = Invoke-RestMethod -Method Post -Uri 'https://api.github.com/user/repos' -Headers $headers -Body $body -ContentType 'application/json'
  Write-Output ("CREATED " + $r.full_name + " " + $r.html_url)
} catch {
  $code = $_.Exception.Response.StatusCode.value__
  if ($code -eq 422) { Write-Output 'EXISTS_OR_NAME_ERROR 422' } else { Write-Output ("API_ERROR " + $code) }
}
