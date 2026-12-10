# After-School Classes Front-End (`M01030169`)

Vue.js 3 front-end for browsing after-school lessons, sorting, searching, filtering by teacher, viewing lesson enrolment, and placing orders via the JavaScript `fetch()` API.

## Live Links
- Front-end GitHub Repository: https://github.com/prasannakumar809chiku-dotcom/M01030169-coursework-frontend
- Live GitHub Pages Website: https://prasannakumar809chiku-dotcom.github.io/M01030169-coursework-frontend/
- Back-end API Base URL: https://afterschool-m01030169.onrender.com

## Features
- Displays 12 after-school lessons using `v-for`, each starting with 5 spaces
- Sorting by Subject, Location, Price, or Availability in Ascending/Descending order
- Category filter tabs, available-only filter, and persistent saved shortlist
- Dedicated lesson detail view (`GET /lessons/:id`) with learning outcomes and teacher profile
- Add to Cart / Remove from Cart / quantity `-` and `+` controls with live space updates, toast notification, and button disable at 0
- Checkout form inside the shopping cart validating name (letters only) and phone (numbers only)
- Live backend search across subject, location, price, and availability
- Teacher selector showing teacher info and lessons taught by the selected teacher
- Purchased spaces lookup via `GET /enrolment/:lessonid`

## Local Preview
Serve this folder with a static HTTP server (for example `python3 -m http.server 8080`) and configure `config.js` to point to your local or Render Express API.
