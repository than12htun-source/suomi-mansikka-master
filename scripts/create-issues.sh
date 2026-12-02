#!/usr/bin/env bash
# create-issues.sh — creates labels, milestones and the full backlog of issues
# for the suomi-mansikka-master repo, in the same style as the example screenshot
# (US-xx user stories, SPIKE-xx research, epic / MoSCoW / priority labels, milestones).
#
# Requirements: GitHub CLI (https://cli.github.com) and `gh auth login` done once.
# On Windows run it from Git Bash.
#
# Usage:
#   bash scripts/create-issues.sh                      # uses the repo of the current folder
#   bash scripts/create-issues.sh OWNER/suomi-mansikka-master
#   DRY_RUN=1 bash scripts/create-issues.sh            # only print what would happen
#   CLOSE_DONE=0 bash scripts/create-issues.sh         # keep already-built stories open
#
# Safe to re-run: labels are updated, existing milestones and issues (same title) are skipped.

set -euo pipefail

DRY_RUN="${DRY_RUN:-0}"
CLOSE_DONE="${CLOSE_DONE:-1}"

# ---- milestones (edit names / dates freely) ---------------------------------
MVP="MVP – v1.0"
MVP_DUE="2027-01-31T00:00:00Z"
R2="Release 2"
R2_DUE="2027-04-30T00:00:00Z"

# ---- repo -------------------------------------------------------------------
REPO="${1:-}"
if [ -z "$REPO" ]; then
  if [ "$DRY_RUN" = 1 ]; then REPO="OWNER/suomi-mansikka-master"
  else REPO="$(gh repo view --json nameWithOwner -q .nameWithOwner)"; fi
fi
echo "Repo: $REPO   (dry-run=$DRY_RUN, close-done=$CLOSE_DONE)"

# ---- labels -----------------------------------------------------------------
label() {
  if [ "$DRY_RUN" = 1 ]; then echo "[dry-run] label  $1"; return; fi
  gh label create "$1" --color "$2" --description "$3" -R "$REPO" --force >/dev/null
}
echo "== Labels"
label "user-story"        1d4ed8 "Feature from the grower's point of view"
label "spike"             c2410c "Time-boxed research"
label "tech"              0e7490 "Technical task"
label "needs-estimate"    facc15 "Effort not estimated yet"
label "must"              b91c1c "MoSCoW: must have"
label "should"            d97706 "MoSCoW: should have"
label "could"             65a30d "MoSCoW: could have"
label "High"              e5e7eb "Priority: high"
label "Medium"            e5e7eb "Priority: medium"
label "Low"               e5e7eb "Priority: low"
label "epic: calendar"    bbf7d0 "Cropping calendar"
label "epic: cultivars"   bfdbfe "Varieties and hardiness zones"
label "epic: soil-water"  a5f3fc "Soil and irrigation"
label "epic: protection"  fbcfe8 "Pests and diseases"
label "epic: platform"    ddd6fe "Language, mobile, quality, delivery"
label "epic: content"     fed7aa "Sources and reference content"
label "epic: weather"     bae6fd "Weather at my location"

# ---- milestones -------------------------------------------------------------
milestone() {
  if [ "$DRY_RUN" = 1 ]; then echo "[dry-run] milestone  $1 (due $2)"; return; fi
  gh api "repos/$REPO/milestones" -f title="$1" -f due_on="$2" -f state=open >/dev/null 2>&1 \
    && echo "created milestone: $1" || echo "milestone exists, skipped: $1"
}
echo "== Milestones"
milestone "$MVP" "$MVP_DUE"
milestone "$R2" "$R2_DUE"

# ---- issue helpers ----------------------------------------------------------
EXISTING=""
if [ "$DRY_RUN" != 1 ]; then
  EXISTING="$(gh issue list -R "$REPO" --state all --limit 1000 --json title -q '.[].title')"
fi
N=0

create() { # title labels milestone body is_done
  local title="$1" labels="$2" ms="$3" body="$4" is_done="${5:-0}" url
  if printf '%s\n' "$EXISTING" | grep -Fxq -- "$title"; then echo "skip     $title"; return; fi
  if [ "$DRY_RUN" = 1 ]; then
    N=$((N + 1)); echo "[dry-run] #$N  $title   [$labels]   ($ms)  done=$is_done"; return
  fi
  url="$(gh issue create -R "$REPO" --title "$title" --label "$labels" --milestone "$ms" --body "$body")"
  echo "created  $url   $title"
  if [ "$is_done" = 1 ] && [ "$CLOSE_DONE" = 1 ]; then
    gh issue close "${url##*/}" -R "$REPO" --reason completed \
      --comment "Already implemented in the current build (v1.0)." >/dev/null
  fi
}

checklist() { # is_done criteria...   (criterion starting with "x:" is pre-checked)
  local is_done="$1" c mark out=""; shift
  for c in "$@"; do
    mark="[ ]"; [ "$is_done" = 1 ] && mark="[x]"
    if [[ "$c" == x:* ]]; then mark="[x]"; c="${c#x:}"; fi
    out+="- $mark $c"$'\n'
  done
  printf '%s' "$out"
}

story() { # id title epic moscow prio milestone is_done role want why criteria...
  local id="$1" title="$2" epic="$3" moscow="$4" prio="$5" ms="$6" is_done="$7" role="$8" want="$9" why="${10}"
  shift 10
  local body
  body="**As a** ${role},"$'\n'"**I want** ${want},"$'\n'"**so that** ${why}."$'\n\n'"## Acceptance criteria"$'\n'
  body+="$(checklist "$is_done" "$@")"
  create "$id $title" "user-story,epic: $epic,$moscow,needs-estimate,$prio" "$ms" "$body" "$is_done"
}

spike() { # id title epic moscow prio milestone goal questions...
  local id="$1" title="$2" epic="$3" moscow="$4" prio="$5" ms="$6" goal="$7"
  shift 7
  local body
  body="## Goal"$'\n'"${goal}"$'\n\n'"## Questions to answer"$'\n'
  body+="$(checklist 0 "$@")"$'\n\n'
  body+="## Time-box"$'\n'"1–2 days. Outcome: a short written recommendation as a comment on this issue."
  create "$id $title" "spike,epic: $epic,$moscow,$prio" "$ms" "$body" 0
}

tech() { # id title moscow prio milestone description criteria...
  local id="$1" title="$2" moscow="$3" prio="$4" ms="$5" desc="$6"
  shift 6
  local body
  body="## Description"$'\n'"${desc}"$'\n\n'"## Done when"$'\n'
  body+="$(checklist 0 "$@")"
  create "$id $title" "tech,epic: platform,$moscow,needs-estimate,$prio" "$ms" "$body" 0
}

echo "== Issues"

# =============================== epic: calendar ===============================
story US-01 "View the cropping calendar" calendar must High "$MVP" 1 \
  "strawberry grower" "to see a season-by-season cropping calendar" \
  "I know when to prepare soil, plant, protect, harvest and winterize" \
  "Shows 4 periods: Apr–May, June, Jul–Aug, Sep–Oct" \
  "Each period has a title and concrete actions" \
  "Available in Finnish and English"

story US-02 "See what to do this month" calendar should Medium "$MVP" 0 \
  "strawberry grower" "the current month's tasks highlighted at the top of the calendar" \
  "I do not have to search for what is relevant now" \
  "Current period is highlighted automatically" \
  "Off-season months (Nov–Mar) show a winter-care message" \
  "Highlight is based on the device date"

story US-03 "Print or save the calendar as PDF" calendar could Low "$R2" 0 \
  "strawberry grower" "to print the calendar or save it as a PDF" \
  "I can keep it in the packing shed or share it with workers" \
  "Print layout hides tabs and header controls" \
  "Fits on one A4 page" \
  "Works in both languages"

story US-04 "Get a frost warning for my area" calendar could Low "$R2" 0 \
  "strawberry grower" "to be warned when night frost is forecast during flowering" \
  "I can cover the plants with fleece in time" \
  "Grower can choose a location" \
  "Warning is shown when forecast minimum is -2°C or lower in June" \
  "Data source is decided in SPIKE-03"

# =============================== epic: cultivars ==============================
story US-05 "Browse the 20 recommended varieties" cultivars must High "$MVP" 1 \
  "strawberry grower" "to browse a catalog of recommended varieties" \
  "I can compare their season, hardiness and character" \
  "Each card shows name, origin, season, hardiness and description" \
  "LUKE-recommended varieties are marked" \
  "Available in Finnish and English"

story US-06 "Pick my hardiness zone and see which varieties survive" cultivars must High "$MVP" 0 \
  "strawberry grower" "to select my zone (1–6) and see only the varieties hardy enough" \
  "I do not plant a variety that will winter-kill" \
  "Zone selector at the top of the Varieties tab" \
  "Varieties whose hardiness is below the zone requirement are hidden or clearly flagged" \
  "Selected zone is remembered (see US-20)" \
  "Zone-to-temperature mapping is verified in SPIKE-01"

story US-07 "Filter and search varieties" cultivars should Medium "$MVP" 0 \
  "strawberry grower" "to search by name and filter by season and origin" \
  "I can find the right variety quickly" \
  "Search box filters by name" \
  "Season filter (early / mid / late) works in both languages" \
  "Empty-result message is shown when nothing matches"

story US-08 "Compare varieties side by side" cultivars could Low "$R2" 0 \
  "strawberry grower" "to select 2–3 varieties and compare them in a table" \
  "I can choose between similar options" \
  "Compare checkbox on each card" \
  "Comparison shows season, hardiness, origin, disease notes" \
  "Works on mobile (horizontal scroll or stacked)"

story US-09 "See rating and intended use of a variety" cultivars should Medium "$R2" 0 \
  "strawberry grower" "to see each variety's rating and whether it suits fresh sale, jam/freezing or tunnels" \
  "I can match varieties to my sales channel" \
  "Rating is shown on the card (data already exists in the code)" \
  "New 'use' field added to the variety data" \
  "Rating source is documented (see SPIKE-01)"

# ============================== epic: soil-water ==============================
story US-10 "Calculate daily water need" soil-water must High "$MVP" 1 \
  "strawberry grower" "to enter plant count, growth stage and temperature and get a daily water estimate" \
  "I can plan drip irrigation" \
  "Inputs: plants, stage, average temperature" \
  "Result updates instantly and is shown in liters per day" \
  "Result label is localized"

story US-11 "Understand how the water result is calculated" soil-water should Medium "$MVP" 0 \
  "strawberry grower" "to see the formula and assumptions behind the water estimate" \
  "I can trust it and adjust it for my soil" \
  "Formula and per-stage liters/plant/day are shown under the result" \
  "Heat factor (above 24°C) is explained" \
  "A clear note says the value is an estimate" \
  "Numbers are validated in SPIKE-04"

story US-12 "Get irrigation run time from my drip system" soil-water should Medium "$R2" 0 \
  "strawberry grower" "to enter emitter flow rate and spacing and get minutes of irrigation per day" \
  "I can set my irrigation timer correctly" \
  "Inputs: emitter flow (L/h), emitters per plant" \
  "Output: minutes per day and per irrigation round" \
  "Handles invalid or zero values gracefully"

story US-13 "See fertilizer guidance for each growth stage" soil-water should Medium "$R2" 0 \
  "strawberry grower" "stage-by-stage fertilizer guidance (including high-K autumn feed)" \
  "I feed the plants correctly and harden them for winter" \
  "Guidance for spring, flowering, fruiting and post-harvest" \
  "pH target 5.5–6.5 and liming advice included" \
  "Content reviewed against an official Finnish source"

# ============================== epic: protection ==============================
story US-14 "Browse pests and diseases with pictures" protection must High "$MVP" 1 \
  "strawberry grower" "to browse common pests and diseases with a picture, symptoms and control advice" \
  "I can recognize problems early" \
  "7 entries: 4 diseases and 3 pests" \
  "Each has a picture, symptoms and control strategy" \
  "Available in Finnish and English"

story US-15 "Identify a problem from my own photo" protection must High "$MVP" 0 \
  "strawberry grower" "to take or upload a photo of a leaf or berry and get a likely diagnosis" \
  "I can act before the problem spreads" \
  "x:Camera capture and file upload work" \
  "Result is based on real image analysis, not a random choice (currently a demo)" \
  "Top 3 likely causes with confidence are shown" \
  "A disclaimer asks the grower to confirm with an expert" \
  "Approach is decided in SPIKE-02"

story US-16 "Filter pests vs diseases" protection should Medium "$MVP" 0 \
  "strawberry grower" "to filter the list by 'pest' or 'disease'" \
  "I can narrow down what I am seeing" \
  "Filter chips: All / Diseases / Pests" \
  "Data already has a type field" \
  "Filter works with the thumbnail grid"

story US-17 "Get disease-risk alerts from the weather" protection could Low "$R2" 0 \
  "strawberry grower" "to be alerted when the weather favors grey mould or mildew" \
  "I can spray or ventilate preventively" \
  "Alert on humid, warm periods during harvest" \
  "Alert links to the matching control advice" \
  "Weather source decided in SPIKE-03"

story US-18 "Keep a log of my findings" protection could Low "$R2" 0 \
  "strawberry grower" "to save a photo, diagnosis, field and date" \
  "I can track outbreaks across the season" \
  "Entries stored on the device (no account required)" \
  "List sorted by date, entries can be deleted" \
  "Photos are not uploaded anywhere"

# =============================== epic: platform ===============================
story US-19 "Switch between Finnish and English" platform must High "$MVP" 1 \
  "grower" "to switch the whole app between Finnish and English" \
  "I can read it in my own language" \
  "FI/EN toggle in the header" \
  "All tabs, buttons and messages are translated"

story US-20 "Remember my language and zone" platform should Medium "$MVP" 0 \
  "returning user" "the app to remember my language and hardiness zone" \
  "I do not have to set them again on every visit" \
  "Saved in localStorage with try/catch" \
  "Works when storage is blocked" \
  "<html lang> attribute follows the chosen language"

story US-21 "Use the app comfortably on my phone in the field" platform must High "$MVP" 0 \
  "grower in the field" "a layout that works on a small phone screen" \
  "I can use it while standing in the strawberry rows" \
  "No horizontal page scroll at 360px width" \
  "Touch targets are at least 44px" \
  "Header and tabs fit or scroll cleanly" \
  "Tested on Android Chrome and iOS Safari"

story US-22 "Use the app offline" platform could Low "$R2" 0 \
  "grower with poor mobile coverage" "the app to work without internet" \
  "I can read advice at remote fields" \
  "Installable as a PWA" \
  "Calendar, varieties and pest info available offline" \
  "Camera upload queues or shows a clear offline message"

story US-23 "Use the app in Swedish and Burmese" platform could Low "$R2" 0 \
  "grower or student" "additional interface languages beyond Finnish and English" \
  "more people can use and learn from the app" \
  "Translations are structured in one dictionary per language" \
  "Language selector supports more than two languages" \
  "Missing strings fall back to English"

story US-24 "Use the app with a screen reader and good contrast" platform should Medium "$MVP" 0 \
  "user with a visual impairment" "an accessible interface" \
  "I can use the app independently" \
  "Colour contrast meets WCAG 2.1 AA" \
  "Tabs use proper roles and keyboard navigation" \
  "Images have meaningful alt text in the chosen language" \
  "Camera and upload buttons have accessible labels"

# =============================== epic: content ================================
story US-25 "Open trusted source websites" content should Medium "$MVP" 1 \
  "grower" "links to LUKE, Ruokavirasto and the berry growers' association" \
  "I can read official guidance" \
  "Links open in a new tab" \
  "Each has a short description in both languages"

story US-26 "See the source behind each recommendation" content should Medium "$R2" 0 \
  "grower" "to see where each piece of advice comes from" \
  "I can trust the information and read more" \
  "Each variety, pest and calendar item has a source link" \
  "Last-verified date shown" \
  "Sources are collected during SPIKE-01 and SPIKE-05"

# ================================== spikes ====================================
spike SPIKE-01 "Verify cultivar data against official sources" content must High "$MVP" \
  "The variety catalog (hardiness temperatures, ratings, release years such as 'LUKE 2024/2025', zone mapping) was written without source references. Before launch it must be checked against LUKE, the growers' association or nursery catalogs." \
  "Which hardiness values and zone ranges are officially documented?" \
  "Are the release years and breeder names correct for Maiju, Lumi, Lumotar and Marketta?" \
  "Where do the 'rating' values come from, or should they be removed?" \
  "Which varieties should be dropped, replaced or added to reach a solid 20?"

spike SPIKE-02 "Choose an approach for real photo-based diagnosis" protection must High "$MVP" \
  "The current photo diagnosis picks a random entry (demo only). Decide how to identify strawberry problems from a photo in a way that is honest and useful." \
  "Options: hosted vision-model API, open strawberry disease dataset + own model, on-device model — accuracy, cost, privacy?" \
  "What datasets exist and what are their licences?" \
  "How do we show uncertainty and avoid wrong spray advice?" \
  "Is a simpler guided questionnaire ('what do you see?') a better MVP?"

spike SPIKE-03 "Pick a weather data source for frost and disease alerts" calendar could Low "$R2" \
  "Frost warnings and humidity-based disease alerts need a forecast. Check the Finnish Meteorological Institute open data and alternatives." \
  "Is the FMI open data API usable from a browser/server route (CORS, limits, licence)?" \
  "Which parameters give frost and leaf-wetness risk?" \
  "How do we pick a location without an account?"

spike SPIKE-04 "Validate the irrigation formula with an agronomist" soil-water must High "$MVP" \
  "The water calculator uses fixed liters per plant per day (0.3 / 0.5 / 0.75, x1.3 above 24°C). These numbers were not taken from a source and must be checked for Finnish conditions and drip systems." \
  "What are realistic daily liters per plant per growth stage in Finland?" \
  "Does soil type or mulch change the numbers?" \
  "Should the heat factor be a smooth curve instead of a single threshold?"

spike SPIKE-05 "Check that recommended crop-protection products are authorised in Finland" protection must High "$MVP" \
  "The control advice mentions products such as Gliocladium catenulatum (Serenade), pyrethrum and elemental sulfur. Recommendations must match what is currently authorised in Finland and for organic production." \
  "Which products are listed in the official Finnish plant protection product register for strawberries?" \
  "Which advice should be generic (biological/cultural) instead of product names?" \
  "What disclaimer text is required or wise?"

spike SPIKE-06 "Find properly licensed photos for pests and diseases" protection should Medium "$R2" \
  "The app now uses drawn illustrations. Real photos would help recognition, but need clear licences." \
  "Which sources allow reuse (Wikimedia Commons CC licences, LUKE, extension services)?" \
  "What attribution is required and where is it shown in the UI?" \
  "Can LUKE or growers contribute their own photos?"

# =============================== epic: weather ================================
story US-27 "See the weather at my location on the main page" weather should High "$MVP" 0 \
  "grower" "a weather card for my current location on the main page" \
  "I can see the conditions and cautions before I go to the field" \
  "Card shows current weather and a 3-day outlook from the free Open-Meteo API (no key)" \
  "Location is requested only when I press Use my location; a list of Finnish cities is the fallback" \
  "Weather cautions (frost, wind, heat, heavy rain, wet spell) appear directly under the summary" \
  "The card tells me to contact my regional agricultural officers for details" \
  "Open-Meteo.com is credited (CC BY 4.0); loading and error states work"

spike SPIKE-07 "Validate the weather caution thresholds with agricultural advisors" weather must High "$MVP" \
  "The weather cautions use general starting values (frost 0°C, gust 14 m/s, heat above 24°C, rain 20 mm/day or 15 mm in 3 days). They are not verified." \
  "Which thresholds do Finnish strawberry advisors recommend per season and growth stage?" \
  "Which official warnings (Finnish Meteorological Institute) should be linked instead?" \
  "Does the project stay non-commercial, or is a paid weather plan needed?"

# =============================== tech tasks ===================================
tech TECH-01 "Add a GitHub Actions workflow for lint and build" should Medium "$MVP" \
  "Run the build on every push and pull request so broken code is caught early." \
  "Workflow runs npm ci and npm run build on Node 20+" \
  "Status badge added to the README"

tech TECH-02 "Deploy the app to Vercel" must High "$MVP" \
  "Connect the GitHub repo to Vercel for automatic preview and production deploys." \
  "Production URL works on mobile" \
  "Each pull request gets a preview deployment" \
  "Custom domain decision recorded"

tech TECH-03 "Write the README" should Medium "$MVP" \
  "Explain what the app is, how to run it and how to add content." \
  "Install and run instructions (npm install, npm run dev)" \
  "Project structure explained (app/, components/, lib/data/, public/pathogens)" \
  "How to add a variety or a pest/disease and its picture"

tech TECH-04 "Split app/page.js into components" could Low "$R2" \
  "page.js contains every tab in one large file. Split it into components to make changes safer." \
  "One component per tab under components/" \
  "No visual or behaviour change" \
  "Build still passes"

tech TECH-05 "Add unit tests for the water calculation" could Low "$R2" \
  "Move calculateWater into lib/ and cover it with tests, especially after SPIKE-04 changes the numbers." \
  "Pure function in lib/water.js" \
  "Tests cover each stage, the heat threshold and zero plants" \
  "Test script runs in CI (TECH-01)"

echo "Done."
