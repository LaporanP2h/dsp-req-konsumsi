DSP REQUEST KONSUMSI — DASHBOARD GA

File:
- index.html: dashboard GA, already configured with the deployed Apps Script URL.

Apps Script Web App:
https://script.google.com/macros/s/AKfycbw7hklFEehjfn1_8mlG14EdyCeihHAiv34ITbj2TqUs8BU_fp4bW2iQE6HN9rQqZBIt/exec

Admin code:
Admin123

Upload:
1. Upload index.html to the GitHub repository used for the dashboard.
2. Deploy/redeploy the repository on Vercel.
3. Open the deployed site and sign in with Admin123.

Important:
- This package contains the GA dashboard page only.
- Do not replace the public Request Konsumsi form homepage with this dashboard
  if the same repository currently hosts the employee submission form.
- The dashboard uses JSONP GET endpoints: action=gaLogin and action=gaDashboard.
- Apps Script backend must already be deployed with the integrated V2 Code.gs.
- Current backend source schema is December 2026, with 4 daily columns per date.
