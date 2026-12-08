CUBICAL WEBSITE CLONE
Source: https://subtle-zabaione-295b69.netlify.app/
Saved on: 5 December 2026

WHAT IS IN THIS FOLDER

website\                Full offline copy of the site (open website\index.html in Chrome)
  index.html            Home page
  about-us\             About Us section (index, our-company, growth-story)
  products\             Products section (index, personal-loan, business-loan, ev-financing, financial-services)
  investor-relations\   Investor Relations section (index, financials, shareholders, governance, policies, disclosures, subsidiary, kyc)
  partners\             Partners page
  contact-us\           Contact Us page
  files\                All downloadable files:
                          - 28 shareholding pattern HTML reports
                          - ~152 PDFs (annual reports, quarterly results, board meeting notices, policies)
  assets\               Static assets:
    fonts\              Web fonts (Inter)
    img\                Images (logos, photos, hero, cards, story, subcat)
    js\                 site.js
    vendor\             FontAwesome icons
  dist\                 Compiled CSS (site.css) — referenced by all pages, do not move
  favicon.ico           Site favicon
  _pages.json           Every page's URL, title and extracted text (machine readable)

content\                The website's text only, without the code
  ALL_PAGES_CONTENT.md  Every main page's text in one file
  pages\*.md            One file per main page
  shareholding-reports\ Text of each shareholding pattern report (one .md per report)

open-items-doc\         Placeholder and information request list for the client
  Open-items-questions.txt    Plain text version
  Open-items-questions.docx   Word version
  Open-items-questions.pdf    PDF version

file-inventory.csv      List of every downloaded file and its size

NOTES
- The site is a plain static site (HTML, CSS and JS), so this copy has everything the
  browser receives. Nothing runs on a server except the hosting itself.
- The EMI calculator on the Home page runs in the browser, so it also works offline.
- Pages were saved as they were on the date above. Run the crawl again to refresh them.
- dist\site.css is the main stylesheet. All 18 HTML pages reference it via relative paths.
  Moving it would break all pages. Keep it in website\dist\.
