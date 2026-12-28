# Run only with Aastha open, bottom tabs visible and keyboard closed.
$ErrorActionPreference = 'Stop'
$pkg = 'com.aasthapujajaap.app'
if ((adb shell getprop ro.product.model).Trim() -ne 'SM-A127F') { throw 'Wrong phone' }
if ((adb shell wm size) -notmatch '720x1600') { throw 'Unexpected resolution' }
if (adb shell dumpsys input_method | Select-String 'mInputShown=true') { throw 'Close keyboard' }
$sequence = '83 230 360 480 630 83 230 360 480 630 83 230 360 480 630 83'
adb shell dumpsys gfxinfo $pkg reset | Out-Null
$run = 'for i in ' + $sequence + '; do dumpsys window | grep mCurrentFocus | grep -q com.aasthapujajaap.app || break; input tap $i 1432 || break; echo tap; sleep 0.6; done'
$count = @(adb shell $run | Select-String '^tap$').Count
if ($count -ne 16) { throw "Incomplete navigation run ($count taps)" }
$stats = adb shell dumpsys gfxinfo $pkg
$stats | Select-String 'Total frames rendered|Janky frames|percentile' | Select-Object -First 7
$line = $stats | Select-String '^\s*Janky frames:' | Select-Object -First 1
if ("$line" -notmatch '\(([0-9.]+)%\)') { throw 'Frame metrics unavailable' }
if ([double]$Matches[1] -ge 10) { throw 'Frame delay exceeds release target' }
