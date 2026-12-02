$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$out = Join-Path (Get-Location) 'Suomi-Mansikka-Master-Presentation.pptx'
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('smm-ppt-' + [guid]::NewGuid().ToString('N'))
$slidesDir = Join-Path $tmp 'ppt/slides'
$relsDir = Join-Path $tmp 'ppt/_rels'
New-Item -ItemType Directory -Force -Path $slidesDir,$relsDir,(Join-Path $tmp '_rels') | Out-Null

function XmlEscape([string]$s) { [System.Security.SecurityElement]::Escape($s) }
function TextShape([int]$id,[string]$name,[int]$x,[int]$y,[int]$w,[int]$h,[string]$text,[int]$size,[string]$color,[bool]$bold=$false) {
  $weight = if ($bold) {' b="1"'} else {''}
  $safe = XmlEscape $text
  return ('<p:sp><p:nvSpPr><p:cNvPr id="{0}" name="{1}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="{2}" y="{3}"/><a:ext cx="{4}" cy="{5}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="ctr"/><a:lstStyle/><a:p><a:pPr algn="l"><a:buNone/></a:pPr><a:r><a:rPr lang="en-US" sz="{6}"{7} dirty="0"><a:solidFill><a:srgbClr val="{8}"/></a:solidFill><a:latin typeface="Aptos"/></a:rPr><a:t>{9}</a:t></a:r><a:endParaRPr lang="en-US" sz="{6}"/></a:p></p:txBody></p:sp>' -f $id,$name,$x,$y,$w,$h,($size*100),$weight,$color,$safe)
}
function RectShape([int]$id,[int]$x,[int]$y,[int]$w,[int]$h,[string]$fill) {
 return ('<p:sp><p:nvSpPr><p:cNvPr id="{0}" name="Card {0}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="{1}" y="{2}"/><a:ext cx="{3}" cy="{4}"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="{5}"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>' -f $id,$x,$y,$w,$h,$fill)
}

$slides = @(
  @{ title='SUOMI MANSIKKA MASTER'; sub='A digital guide to growing strawberries in Finland'; cards=@(@('A practical growing companion','From seasonal planning to plant health.'),@('Built for Finnish conditions','A bilingual Finnish and English web project.'),@('Presented by Than Myint Htun','Project overview for the teacher and principal.')) },
  @{ title='WHY THIS PROJECT?'; sub='Strawberry growing involves many decisions across a short, weather-sensitive season.'; cards=@(@('Plan the season','Know what to do from spring preparation through harvest and winter.'),@('Choose with context','Compare varieties and Finnish growing zones in one place.'),@('Find guidance quickly','Keep practical growing information together in an accessible website.')) },
  @{ title='ONE WEBSITE, SIX LEARNING AREAS'; sub='The home page connects growers to focused, easy-to-navigate guides.'; cards=@(@('01  Growing calendar','Seasonal tasks and agronomic practices.'),@('02  Varieties & zones','A catalogue of 20 strawberry varieties and zones I–VIII.'),@('03  Soil & water','Soil preparation, raised beds and irrigation planning.'),@('04  Tunnel systems','Guides to walk-in high tunnels and low tunnels.'),@('05  Plant protection','Pest and disease reference with identification support.'),@('06  Useful links','Connections to Finnish agricultural information sources.')) },
  @{ title='A GROWING SEASON AT A GLANCE'; sub='The calendar organizes work around the crop, not just a list of topics.'; cards=@(@('APR–MAY  ·  Prepare','Choose a sunny, well-drained site; prepare soil and establish healthy plants.'),@('MAY–JUN  ·  Flower','Monitor frost, flowering and pollination; ventilate tunnels.'),@('JUN–AUG  ·  Grow & harvest','Check moisture, pick ripe fruit regularly and scout for problems.'),@('AUG–OCT  ·  Recover','Manage the stand after harvest and prepare plants for winter.')) },
  @{ title='PRACTICAL TOOLS FOR GROWERS'; sub='The project combines reference material with simple, interactive helpers.'; cards=@(@('Variety guide','Explore 20 listed varieties, their season and descriptions.'),@('Water calculator','Estimate irrigation needs to support planning.'),@('Local weather card','View weather data using location or a Finnish city selection.'),@('Photo-based support','Request a preliminary match against the local pest and disease catalogue.')) },
  @{ title='DESIGNED TO BE ACCESSIBLE'; sub='A small, responsive web application built with a clear structure.'; cards=@(@('Finnish + English','Switch languages throughout the main experience.'),@('Simple navigation','Home cards and section navigation lead into each guide.'),@('Modern web stack','Next.js, React and Tailwind CSS; organized page and content modules.'),@('Optional demo login','Email-only browser login demonstrates a simple user flow.')) },
  @{ title='HOW IT IS BUILT'; sub='The project is structured so its guides and content can grow over time.'; cards=@(@('Interface','Next.js App Router pages with reusable React components.'),@('Content','Separate data files for calendar, varieties, zones, links and plant problems.'),@('Services','Open-Meteo weather card; optional AI photo assessment configuration.'),@('Quality','Vitest unit tests and Supabase test setup with a local-only seed guard.')) },
  @{ title='RESPONSIBLE USE & NEXT STEPS'; sub='The project is a learning and planning aid; some outputs need expert confirmation.'; cards=@(@('Use as a guide','Weather advice and water estimates are starting points, not official recommendations.'),@('Verify content','Variety information and some growing values need review against current Finnish sources.'),@('Treat photo matches cautiously','AI identification is preliminary; confirm suspected issues with an expert.'),@('Future improvements','Validate all guidance, improve examples and accessibility, then gather grower feedback.')) },
  @{ title='THANK YOU'; sub='Suomi Mansikka Master  ·  A Finnish strawberry-growing guide'; cards=@(@('Questions & discussion','What should a useful growing guide help a grower decide?'),@('Project author','Than Myint Htun'),@('Explore the project','Bilingual guidance for planning, growing and protecting strawberries.')) }
)

$slideRefs = ''
for ($i=0; $i -lt $slides.Count; $i++) {
  $s=$slides[$i]; $n=$i+1; $shapes=''
  $shapes += RectShape 2 0 0 12192000 160020 '246B4A'
  $shapes += TextShape 3 'Title' 685800 457200 10800000 620000 $s.title 28 '183B2D' $true
  $shapes += TextShape 4 'Subtitle' 685800 1110000 10800000 650000 $s.sub 16 '52675B' $false
  $count=$s.cards.Count
  if ($count -eq 6) { $cols=2; $rows=3 } elseif ($count -eq 4) { $cols=2; $rows=2 } else { $cols=1; $rows=$count }
  $gapX=250000; $gapY=170000; $left=685800; $top=2050000; $totalW=10800000; $totalH=4370000
  $cw=[int](($totalW-(($cols-1)*$gapX))/$cols); $ch=[int](($totalH-(($rows-1)*$gapY))/$rows)
  for($j=0;$j -lt $count;$j++) {
    $col=$j%$cols; $row=[math]::Floor($j/$cols); $x=$left+$col*($cw+$gapX); $y=$top+$row*($ch+$gapY); $id=10+$j*3
    $shapes += RectShape $id $x $y $cw $ch 'F0F5EF'
    $shapes += TextShape ($id+1) "CardTitle$j" ($x+180000) ($y+100000) ($cw-360000) 440000 $s.cards[$j][0] 17 '246B4A' $true
    $shapes += TextShape ($id+2) "CardText$j" ($x+180000) ($y+590000) ($cw-360000) ($ch-700000) $s.cards[$j][1] 13 '35453B' $false
  }
  $shapes += TextShape 90 'Footer' 685800 6500000 10800000 250000 'SUOMI MANSIKKA MASTER     •     PROJECT PRESENTATION' 9 '718078' $false
  $xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></p:bgPr></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>{0}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>' -f $shapes
  [IO.File]::WriteAllText((Join-Path $slidesDir "slide$n.xml"),$xml,[Text.UTF8Encoding]::new($false))
  $slideRefs += ('<p:sldId id="{0}" r:id="rId{1}"/>' -f (255+$n),($n+1))
  [IO.File]::WriteAllText((Join-Path $relsDir "slide$n.xml.rels"),'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/></Relationships>',[Text.UTF8Encoding]::new($false))
}

$presentation='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>{0}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000" type="wide"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>' -f $slideRefs
[IO.File]::WriteAllText((Join-Path $tmp 'ppt/presentation.xml'),$presentation,[Text.UTF8Encoding]::new($false))
$slideRelationships = ($slides | ForEach-Object -Begin {$j=0} -Process {$j++; ('<Relationship Id="rId{0}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide{1}.xml"/>' -f ($j+1),$j)}) -join ''
[IO.File]::WriteAllText((Join-Path $tmp 'ppt/_rels/presentation.xml.rels'),('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>'+ $slideRelationships +'</Relationships>'),[Text.UTF8Encoding]::new($false))

$layout='<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank" preserve="1"><p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>'
$master='<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMap accent1="246B4A" accent2="E8B04A" accent3="88A96B" accent4="C86E57" accent5="81928A" accent6="B5C59A" bg1="FFFFFF" bg2="F0F5EF" tx1="183B2D" tx2="52675B" hlink="0563C1" folHlink="954F72" dk1="000000" dk2="183B2D" lt1="FFFFFF" lt2="F0F5EF"/><p:sldLayoutIdLst><p:sldLayoutId id="1" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>'
New-Item -ItemType Directory -Force (Join-Path $tmp 'ppt/slideLayouts'),(Join-Path $tmp 'ppt/slideMasters'),(Join-Path $tmp 'ppt/slideMasters/_rels') | Out-Null
[IO.File]::WriteAllText((Join-Path $tmp 'ppt/slideLayouts/slideLayout1.xml'),$layout,[Text.UTF8Encoding]::new($false))
[IO.File]::WriteAllText((Join-Path $tmp 'ppt/slideMasters/slideMaster1.xml'),$master,[Text.UTF8Encoding]::new($false))
[IO.File]::WriteAllText((Join-Path $tmp 'ppt/slideMasters/_rels/slideMaster1.xml.rels'),'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/></Relationships>',[Text.UTF8Encoding]::new($false))
$types='<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>'
for($n=1;$n -le $slides.Count;$n++){$types+="<Override PartName=""/ppt/slides/slide$n.xml"" ContentType=""application/vnd.openxmlformats-officedocument.presentationml.slide+xml""/>"}
$types+='</Types>'
[IO.File]::WriteAllText((Join-Path $tmp '[Content_Types].xml'),$types,[Text.UTF8Encoding]::new($false))
[IO.File]::WriteAllText((Join-Path $tmp '_rels/.rels'),'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>',[Text.UTF8Encoding]::new($false))
if(Test-Path $out){Remove-Item -LiteralPath $out -Force}
$archive = [IO.Compression.ZipFile]::Open($out,[IO.Compression.ZipArchiveMode]::Create)
Get-ChildItem -LiteralPath $tmp -Recurse -File | ForEach-Object {
  $relative = $_.FullName.Substring($tmp.Length).TrimStart('\','/').Replace('\','/')
  [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$_.FullName,$relative,[IO.Compression.CompressionLevel]::Optimal) | Out-Null
}
$archive.Dispose()
Remove-Item -LiteralPath $tmp -Recurse -Force
Write-Output $out
