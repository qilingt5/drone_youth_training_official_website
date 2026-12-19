/**
 * English source strings: the single source of truth for every piece of UI
 * text on the public site and in the admin panel.
 *
 * Rules:
 *  - Components never hard-code UI text. They call t("key", ...args), which
 *    looks up the active locale, falls back to English, and renders the result
 *    through the printf-style `format()` helper (%s, %d, %%, %1$s).
 *  - `npm run i18n:export` writes these strings (plus admin-managed course
 *    content) to i18n/en.json. Translators return the same file with values
 *    translated; Admin → Translations imports it.
 *  - `npm run i18n:check` fails if code uses a key missing from this file or
 *    if a .tsx file contains literal JSX text.
 */
export const en = {
  // ── Brand & metadata ────────────────────────────────────────────────
  "brand.name": "Skyward Youth Drone Academy",
  "brand.short": "Skyward",
  "meta.title": "%s | Youth STEM Drone Training",
  "meta.description":
    "Hands-on drone programs for ages 8–18 that teach science, engineering, coding and responsible flying with safe, consumer-grade equipment.",

  // ── Navigation ──────────────────────────────────────────────────────
  "nav.skip": "Skip to main content",
  "nav.programs": "Programs",
  "nav.value": "Why it matters",
  "nav.curriculum": "Curriculum",
  "nav.safety": "Safety",
  "nav.gallery": "Gallery",
  "nav.faq": "FAQ",
  "nav.enroll": "Enroll",
  "nav.language": "Language",
  "nav.main": "Main navigation",
  "nav.home": "%s home",

  // ── Hero ────────────────────────────────────────────────────────────
  "hero.eyebrow": "STEM learning that takes off",
  "hero.title": "Young minds, real engineering, open skies.",
  "hero.subtitle":
    "Students ages %d–%d build, code and fly small training drones while learning physics, mathematics and teamwork, all in a safe, supervised environment.",
  "hero.ctaPrimary": "Book a free trial class",
  "hero.ctaSecondary": "Explore programs",

  // ── Stats ───────────────────────────────────────────────────────────
  "stats.label": "Program highlights",
  "stats.valuePlus": "%d+",
  "stats.ratioValue": "1:%d",
  "stats.percentValue": "%d%%",
  "stats.students": "students trained",
  "stats.ratio": "instructor-to-student ratio",
  "stats.partners": "partner schools and libraries",
  "stats.parents": "of parents would recommend us",

  // ── Programs (admin-managed courses are listed here) ───────────────
  "programs.heading": "Programs for every stage",
  "programs.intro":
    "Each program combines classroom theory with hands-on build and flight sessions. Pick a starting point; we'll help you find the right fit.",
  "programs.ages": "Ages %d–%d",
  "programs.sessions": "%d sessions",
  "programs.duration": "%d min each",
  "programs.price": "From %s",
  "programs.cta": "Ask about %s",
  "programs.empty": "New programs are coming soon. Contact us to join the waiting list.",
  "programs.level.beginner": "Beginner",
  "programs.level.intermediate": "Intermediate",
  "programs.level.advanced": "Advanced",

  // ── Educational & cultural value ───────────────────────────────────
  "value.heading": "The educational and cultural value of youth drone programs",
  "value.intro":
    "A drone is a flying laboratory. Every flight puts abstract classroom ideas such as forces, angles, algorithms and data into something students can see, test and improve. Beyond the science, programs like ours build character, community and a sense of shared responsibility for the skies.",
  "value.edu.heading": "Educational value",
  "value.edu.physics.title": "Physics you can feel",
  "value.edu.physics.body":
    "Lift, thrust, drag and gravity stop being diagrams. Students tune propeller speeds and see Newton's laws respond in real time.",
  "value.edu.math.title": "Math with a purpose",
  "value.edu.math.body":
    "Coordinates, vectors, ratios and battery-life calculations become tools for planning a mission rather than worksheet exercises.",
  "value.edu.coding.title": "Coding that moves",
  "value.edu.coding.body":
    "From block-based programming to Python, students write flight routines and immediately watch their logic succeed or fail in the air.",
  "value.edu.engineering.title": "The engineering design process",
  "value.edu.engineering.body":
    "Design, build, test, iterate. Students learn that a crash is data, and that improving a prototype is how real engineers work.",
  "value.edu.teamwork.title": "Teamwork and communication",
  "value.edu.teamwork.body":
    "Pilot, spotter, programmer and mission lead: rotating roles teach students to plan together, give clear instructions and solve problems under time pressure.",
  "value.edu.careers.title": "Pathways to future careers",
  "value.edu.careers.body":
    "Skills from our programs connect to aerospace, environmental science, agriculture, film, mapping and robotics, opening doors long before university.",
  "value.culture.heading": "Cultural and community value",
  "value.culture.citizenship.title": "Responsible digital citizenship",
  "value.culture.citizenship.body":
    "Students learn airspace rules, privacy etiquette and why respecting neighbors matters, building habits of responsible technology use that last a lifetime.",
  "value.culture.heritage.title": "Telling local stories from above",
  "value.culture.heritage.body":
    "With permission and supervision, student projects document parks, landmarks and seasonal change, helping young people see and celebrate their own community.",
  "value.culture.inclusion.title": "STEM for everyone",
  "value.culture.inclusion.body":
    "Scholarships, girls-in-STEM cohorts and multilingual materials make sure curiosity, not background, decides who gets to fly.",
  "value.culture.creativity.title": "Where art meets engineering",
  "value.culture.creativity.body":
    "Aerial photography, choreographed indoor flight and visual storytelling show students that creativity and technical skill strengthen each other.",
  "value.culture.family.title": "Families learning together",
  "value.culture.family.body":
    "Showcase days and family flight nights invite parents, grandparents and siblings into the learning, sparking conversations that continue at home.",
  "value.quote":
    "My daughter used to say she wasn't a math person. Now she calculates flight times for fun and explains them to the whole family.",
  "value.quoteBy": "Parent of a 12-year-old student",

  // ── Curriculum ──────────────────────────────────────────────────────
  "curriculum.heading": "A learning path that grows with your child",
  "curriculum.intro":
    "Four stages take students from their first hover to designing their own autonomous missions.",
  "curriculum.stage": "Stage %d",
  "curriculum.s1.title": "Explorer",
  "curriculum.s1.ages": "Ages 8–10",
  "curriculum.s1.body":
    "Indoor micro-drones, flight basics, block coding and the science of how things fly.",
  "curriculum.s2.title": "Builder",
  "curriculum.s2.ages": "Ages 10–13",
  "curriculum.s2.body":
    "Assemble a training quadcopter, learn electronics and batteries safely, and master stable manual flight.",
  "curriculum.s3.title": "Programmer",
  "curriculum.s3.ages": "Ages 12–15",
  "curriculum.s3.body":
    "Python flight scripts, sensors and simple autonomy, plus an introduction to aerial mapping concepts.",
  "curriculum.s4.title": "Innovator",
  "curriculum.s4.ages": "Ages 14–18",
  "curriculum.s4.body":
    "Team capstone projects that solve a community problem, with a public showcase and competition preparation.",

  // ── Safety ──────────────────────────────────────────────────────────
  "safety.heading": "Safety comes first, every flight",
  "safety.intro":
    "We use consumer-grade training drones and follow local civil aviation rules for recreational flying. Parents always know how their child is supervised.",
  "safety.p1.title": "Small, lightweight trainers",
  "safety.p1.body": "Beginners fly sub-250 g drones with propeller guards, mostly indoors inside netted flight areas.",
  "safety.p2.title": "Qualified instructors",
  "safety.p2.body": "Background-checked instructors trained in first aid, youth safeguarding and recreational flight rules.",
  "safety.p3.title": "Rules of the sky",
  "safety.p3.body": "Outdoor sessions follow local recreational drone regulations, visual line of sight and approved locations only.",
  "safety.p4.title": "Privacy and respect",
  "safety.p4.body": "No flying over people or private property; footage of others is never captured without permission.",
  "safety.p5.title": "Battery and equipment care",
  "safety.p5.body": "Students learn safe charging, storage and pre-flight checklists before they ever take off.",
  "safety.p6.title": "Insured and transparent",
  "safety.p6.body": "Every session is covered by liability insurance, and parents receive a written safety policy at enrollment.",

  // ── Video ───────────────────────────────────────────────────────────
  "video.heading": "See a class in action",
  "video.body":
    "Watch students move from pre-flight checks to their first coded mission. This short film shows what a typical Saturday session looks like.",
  "video.placeholder": "Placeholder video: final program footage coming soon.",
  "video.unsupported": "Your browser does not support embedded video.",

  // ── Gallery ─────────────────────────────────────────────────────────
  "gallery.heading": "Gallery",
  "gallery.intro": "Moments from build days, flight sessions and student showcases.",
  "gallery.notice": "Some photos are freely licensed images by other photographers. Select a credit to see the original and its license.",

  // ── Testimonials ────────────────────────────────────────────────────
  "testimonials.heading": "What families and educators say",
  "testimonials.1.quote":
    "The Builder course gave my son patience I didn't know he had. He rebuilt his drone three times until it flew perfectly.",
  "testimonials.1.by": "Parent, Builder program",
  "testimonials.2.quote":
    "We brought Skyward into our after-school club. Attendance doubled and our students started asking for more math.",
  "testimonials.2.by": "Middle school science teacher",
  "testimonials.3.quote":
    "I learned Python because I wanted my drone to fly a square. Now I want to study aerospace engineering.",
  "testimonials.3.by": "Student, age 15",

  // ── FAQ ─────────────────────────────────────────────────────────────
  "faq.heading": "Frequently asked questions",
  "faq.q1": "Does my child need any experience?",
  "faq.a1": "No. Explorer and Builder programs start from zero. We assess every student in the first session and place them at the right pace.",
  "faq.q2": "Do we need to buy a drone?",
  "faq.a2": "No. All training drones, safety gear and laptops are provided. Families who want a drone at home can ask instructors for age-appropriate recommendations.",
  "faq.q3": "Is drone flying safe for children?",
  "faq.a3": "Yes, with the right equipment and supervision. We use lightweight, guarded trainers, netted indoor areas and a strict instructor ratio.",
  "faq.q4": "Are there regulations we should know about?",
  "faq.a4": "Recreational drone rules vary by country and region. We teach the local rules as part of the curriculum, and all program flying follows them.",
  "faq.q5": "Do you offer scholarships?",
  "faq.a5": "Yes. Need-based scholarships are available for every program. Mention it in the enrollment form and we'll follow up privately.",
  "faq.q6": "Can schools partner with you?",
  "faq.a6": "Absolutely. We run in-school workshops, after-school clubs and teacher training. Use the form below and choose \"School partnership\".",

  // ── Enrollment form ─────────────────────────────────────────────────
  "enroll.heading": "Book a free trial class",
  "enroll.intro": "Tell us a little about your child and we'll recommend a program and a trial date.",
  "enroll.guardianName": "Parent or guardian name",
  "enroll.email": "Email",
  "enroll.phone": "Phone (optional)",
  "enroll.studentAge": "Student age",
  "enroll.program": "Program of interest",
  "enroll.programAny": "Not sure yet: please recommend",
  "enroll.programSchool": "School partnership",
  "enroll.message": "Anything we should know? (optional)",
  "enroll.consent": "I am the parent or legal guardian and agree to be contacted about this enquiry.",
  "enroll.submit": "Request a trial class",
  "enroll.submitting": "Sending…",
  "enroll.success": "Thank you, %s! We'll contact you within %d business days.",
  "enroll.error": "Something went wrong. Please try again or email us directly.",
  "enroll.invalid": "Please check the highlighted fields.",
  "enroll.ageRange": "Programs are for ages %d to %d.",
  "enroll.childNote": "We only collect contact details from parents or guardians, never directly from children.",

  // ── Footer ──────────────────────────────────────────────────────────
  "footer.tagline": "Inspiring the next generation of engineers, scientists and creators, one flight at a time.",
  "footer.rights": "© %d %s. All rights reserved.",
  "footer.civilian": "A civilian educational program using consumer-grade recreational drones.",
  "footer.media": "Photos are freely licensed images from Wikimedia Commons and the video is a placeholder clip; both will be replaced with original program media.",
  "footer.photoCredits": "Photo credits",
  "footer.creditBy": "by %s,",
  "footer.admin": "Staff login",
  "footer.contact": "Contact: %s",

  // ── Shared UI ───────────────────────────────────────────────────────
  "ui.photoCredit": "Photo: %s, %s",
  "ui.backToTop": "Back to top",

  // ── Admin: shell ────────────────────────────────────────────────────
  "admin.title": "%s Admin",
  "admin.nav.dashboard": "Dashboard",
  "admin.nav.courses": "Programs",
  "admin.nav.inquiries": "Enquiries",
  "admin.nav.translations": "Translations",
  "admin.nav.marketing": "Marketing playbook",
  "admin.nav.media": "Media library",
  "admin.nav.site": "Site images",
  "admin.nav.viewSite": "View site",
  "admin.nav.logout": "Log out",
  "admin.nav.language": "Admin language",
  "admin.nav.label": "Admin navigation",
  "admin.nav.apply": "Apply",

  // ── Admin: login ────────────────────────────────────────────────────
  "admin.login.heading": "Staff sign in",
  "admin.login.password": "Password",
  "admin.login.submit": "Sign in",
  "admin.login.error": "Incorrect password.",
  "admin.login.devHint": "Development mode: ADMIN_PASSWORD is not set, so the default password is \"%s\". Set ADMIN_PASSWORD in .env before deploying.",
  "admin.login.notConfigured": "Admin login is disabled until ADMIN_PASSWORD and SESSION_SECRET are configured.",

  // ── Admin: dashboard ────────────────────────────────────────────────
  "admin.dashboard.heading": "Dashboard",
  "admin.dashboard.welcome": "Manage programs, review enquiries and keep every language up to date.",
  "admin.dashboard.courses": "Programs: %d (%d published)",
  "admin.dashboard.inquiries": "Enquiries: %d (%d new)",
  "admin.dashboard.coverage": "Translation coverage",
  "admin.dashboard.coverageRow": "%s: %d%%",
  "admin.dashboard.recent": "Latest enquiries",
  "admin.dashboard.none": "No enquiries yet.",

  // ── Admin: courses ──────────────────────────────────────────────────
  "admin.courses.heading": "Programs",
  "admin.courses.intro": "Programs marked as published appear on the public site. Text entered here is English; translate it through the en.json export like any other string.",
  "admin.courses.add": "Add program",
  "admin.courses.edit": "Edit %s",
  "admin.courses.editShort": "Edit",
  "admin.courses.new": "New program",
  "admin.courses.save": "Save program",
  "admin.courses.delete": "Delete",
  "admin.courses.cancel": "Cancel",
  "admin.confirmDelete": "Delete \"%s\"? This cannot be undone.",
  "admin.courses.empty": "No programs yet.",
  "admin.courses.published": "Published",
  "admin.courses.draft": "Draft",
  "admin.courses.field.title": "Title",
  "admin.courses.field.summary": "Summary",
  "admin.courses.field.level": "Level",
  "admin.courses.field.ageMin": "Minimum age",
  "admin.courses.field.ageMax": "Maximum age",
  "admin.courses.field.sessions": "Number of sessions",
  "admin.courses.field.duration": "Session length (minutes)",
  "admin.courses.field.price": "Price label (e.g. $240)",
  "admin.courses.field.image": "Program image",
  "admin.courses.chooseImage": "Choose image",
  "admin.courses.field.published": "Show on public site",
  "admin.courses.col.title": "Title",
  "admin.courses.col.ages": "Ages",
  "admin.courses.col.status": "Status",
  "admin.courses.col.actions": "Actions",

  // ── Admin: enquiries ────────────────────────────────────────────────
  "admin.inquiries.heading": "Enquiries",
  "admin.inquiries.empty": "No enquiries yet. They will appear here when families submit the trial-class form.",
  "admin.inquiries.col.date": "Received",
  "admin.inquiries.col.guardian": "Guardian",
  "admin.inquiries.col.contact": "Contact",
  "admin.inquiries.col.age": "Age",
  "admin.inquiries.col.program": "Program",
  "admin.inquiries.col.locale": "Language",
  "admin.inquiries.col.status": "Status",
  "admin.inquiries.status.new": "New",
  "admin.inquiries.status.contacted": "Contacted",
  "admin.inquiries.markContacted": "Mark contacted",
  "admin.inquiries.markNew": "Mark new",
  "admin.inquiries.delete": "Delete",

  // ── Admin: translations ─────────────────────────────────────────────
  "admin.tr.heading": "Translations",
  "admin.tr.intro": "English is the source language. To translate the site:",
  "admin.tr.step1": "Download en.json below, or run \"npm run i18n:export\" in the project.",
  "admin.tr.step2": "Translate each value. Keep the keys and placeholders such as %s and %s unchanged; use positional forms like %s if a language needs a different word order.",
  "admin.tr.step3": "Choose the target language, then import the translated file. Each English field is matched to its translation by key.",
  "admin.tr.download": "Download en.json",
  "admin.tr.locale": "Target language",
  "admin.tr.file": "Translated JSON file",
  "admin.tr.import": "Import translations",
  "admin.tr.importing": "Importing…",
  "admin.tr.imported": "Strings imported into %s: %d",
  "admin.tr.unknown": "Keys not found in English (ignored): %d",
  "admin.tr.mismatch": "Rejected because placeholders do not match English: %d",
  "admin.tr.badFile": "That file is not valid translation JSON. Expected an object of \"key\": \"text\" pairs, or an en.json-style export.",
  "admin.tr.progress": "Translated: %d of %d (%d%%)",
  "admin.tr.filter": "Show",
  "admin.tr.filter.all": "All strings",
  "admin.tr.filter.missing": "Missing",
  "admin.tr.filter.issues": "Placeholder issues",
  "admin.tr.search": "Search keys or text",
  "admin.tr.col.key": "Key",
  "admin.tr.col.english": "English",
  "admin.tr.col.translation": "Translation (%s)",
  "admin.tr.status.ok": "Translated",
  "admin.tr.status.missing": "Missing",
  "admin.tr.status.mismatch": "Placeholder mismatch",
  "admin.tr.save": "Save changes",
  "admin.tr.saving": "Saving…",
  "admin.tr.saved": "Translations saved for %s: %d",
  "admin.tr.unsaved": "Unsaved changes: %d",
  "admin.tr.showing": "Showing %d of %d",
  "admin.tr.contentKey": "Program content",

  // ── Admin: media library ────────────────────────────────────────────
  "admin.media.heading": "Media library",
  "admin.media.intro": "Drag images here to upload them, then choose where they appear in Site images or on a program. Uploads are resized to at most %d px and their location data is removed.",
  "admin.media.drop": "Drop images here to upload",
  "admin.media.dropActive": "Release to upload",
  "admin.media.or": "or",
  "admin.media.choose": "Select files",
  "admin.media.limits": "JPEG, PNG, WebP or GIF, up to %d MB each.",
  "admin.media.uploading": "Uploading %s: %d%%",
  "admin.media.uploaded": "Uploaded %s.",
  "admin.media.uploadError": "Could not upload %s: %s",
  "admin.media.err.type": "this file type is not supported",
  "admin.media.err.size": "the file is larger than %d MB",
  "admin.media.err.invalid": "the file is not a readable image",
  "admin.media.err.server": "the server could not save it",
  "admin.media.search": "Search media",
  "admin.media.filter": "Show",
  "admin.media.filter.all": "All media",
  "admin.media.filter.used": "In use on the site",
  "admin.media.filter.unused": "Not in use",
  "admin.media.filter.uploads": "Uploaded by staff",
  "admin.media.count": "Items: %d",
  "admin.media.empty": "No media matches.",
  "admin.media.details": "Attachment details",
  "admin.media.select": "Select an image to see and edit its details.",
  "admin.media.dimensions": "%d × %d px",
  "admin.media.size": "%d KB",
  "admin.media.uploadedOn": "Uploaded %s",
  "admin.media.builtin": "Bundled photo",
  "admin.media.field.title": "Title",
  "admin.media.field.alt": "Alternative text",
  "admin.media.altHelp": "Describe the image for people who can't see it. It is translated through en.json like any other string.",
  "admin.media.field.author": "Credit: author",
  "admin.media.field.license": "Credit: license",
  "admin.media.field.licenseUrl": "License URL",
  "admin.media.field.sourceUrl": "Source URL",
  "admin.media.save": "Save details",
  "admin.media.saving": "Saving…",
  "admin.media.saved": "Details saved.",
  "admin.media.setHero": "Set as hero background",
  "admin.media.setPoster": "Set as video cover",
  "admin.media.addGallery": "Add to gallery",
  "admin.media.isHero": "Current hero background",
  "admin.media.isPoster": "Current video cover",
  "admin.media.inGallery": "In the gallery",
  "admin.media.applied": "Done: the public site now uses this image there.",
  "admin.media.view": "Open full size",
  "admin.media.delete": "Delete permanently",
  "admin.media.confirmDelete": "Delete \"%s\" from the media library? This cannot be undone.",
  "admin.media.inUse": "This image is in use. Remove it from these places before deleting it:",
  "admin.media.notUsed": "Not used on the site.",
  "admin.media.usedIn": "Used in",
  "admin.media.usage.hero": "Hero background",
  "admin.media.usage.poster": "Video cover",
  "admin.media.usage.gallery": "Gallery, position %d",
  "admin.media.usage.course": "Program: %s",
  "admin.media.deleted": "Deleted %s.",
  "admin.media.close": "Close details",

  // ── Admin: site images ──────────────────────────────────────────────
  "admin.site.heading": "Site images",
  "admin.site.intro": "Choose which images the public site uses. Changes go live as soon as you save.",
  "admin.site.hero": "Hero background",
  "admin.site.heroHelp": "Click the preview to set the focal point. That part of the image stays visible on phones and wide screens.",
  "admin.site.focus": "Focal point: %d%% across, %d%% down",
  "admin.site.overlay": "Overlay darkness: %d%%",
  "admin.site.overlayHelp": "A darker overlay keeps the headline readable on bright photos.",
  "admin.site.poster": "Video cover image",
  "admin.site.gallery": "Gallery",
  "admin.site.galleryHelp": "Drag images to reorder them, or use the arrow buttons. The first image is shown large.",
  "admin.site.change": "Change image",
  "admin.site.add": "Add images",
  "admin.site.remove": "Remove from gallery",
  "admin.site.moveUp": "Move earlier",
  "admin.site.moveDown": "Move later",
  "admin.site.save": "Save site images",
  "admin.site.saving": "Saving…",
  "admin.site.saved": "Site images saved. The public site is updated.",
  "admin.site.unsaved": "You have unsaved changes.",
  "admin.site.galleryEmpty": "The gallery is empty, so the Gallery section is hidden on the site. Add images to show it.",
  "admin.site.position": "Position %d",

  // ── Admin: image picker ─────────────────────────────────────────────
  "admin.picker.title": "Choose an image",
  "admin.picker.titleMulti": "Choose images",
  "admin.picker.select": "Use this image",
  "admin.picker.selectMulti": "Add selected (%d)",
  "admin.picker.cancel": "Cancel",
  "admin.picker.none": "No image selected",

  // ── Admin: marketing playbook ───────────────────────────────────────
  "admin.mk.heading": "Marketing playbook",
  "admin.mk.intro":
    "The key factors for marketing a youth STEM drone program effectively. Parents buy outcomes and trust, not gadgets, so every message should answer: Is it safe? What will my child learn? Why you?",
  "admin.mk.factors": "Key factors",
  "admin.mk.f1.title": "1. Know your two audiences",
  "admin.mk.f1.body":
    "Children choose with excitement; parents decide with logic. Show students the thrill of flight, and show parents the skills, safety record and value. Schools and community partners are a third audience with their own goals: curriculum fit, engagement and outcomes.",
  "admin.mk.f2.title": "2. Lead with learning outcomes",
  "admin.mk.f2.body":
    "Frame drones as the vehicle, not the destination: problem-solving, coding, physics, confidence and teamwork. Tie programs to school subjects and future careers so families see long-term value.",
  "admin.mk.f3.title": "3. Make safety and trust visible",
  "admin.mk.f3.body":
    "Publish instructor qualifications, background checks, student ratios, insurance and your safety policy. Explain that you use consumer-grade training drones and follow local recreational flying rules. Trust signals remove the biggest barrier to enrollment.",
  "admin.mk.f4.title": "4. Show, don't tell",
  "admin.mk.f4.body":
    "Short videos of students building and flying, student-made aerial projects and showcase-day highlights outperform any brochure. Only feature children whose guardians have given written media consent.",
  "admin.mk.f5.title": "5. Lower the first step",
  "admin.mk.f5.body":
    "Free trial classes, open houses, library demos and one-day summer taster camps turn curiosity into a low-risk first experience. Follow up within two business days while interest is high.",
  "admin.mk.f6.title": "6. Build partnerships",
  "admin.mk.f6.body":
    "Schools, libraries, makerspaces, scouting groups and STEM nonprofits already have the trust of families. Co-hosted workshops and after-school clubs are often the most cost-effective channel.",
  "admin.mk.f7.title": "7. Use social proof",
  "admin.mk.f7.body":
    "Collect testimonials from parents, teachers and students; share competition results and project stories; encourage reviews on local search listings. A referral reward for families is a strong, inexpensive growth loop.",
  "admin.mk.f8.title": "8. Get found locally",
  "admin.mk.f8.body":
    "Most families search close to home: \"drone classes for kids near me\". Keep local listings accurate, publish helpful articles (how to choose a first drone, drone rules for families) and make the trial booking one click from every page.",
  "admin.mk.f9.title": "9. Time campaigns to the school calendar",
  "admin.mk.f9.body":
    "Plan around back-to-school, holiday breaks and the summer-camp registration window, which often opens months early. Launch early-bird pricing before each enrollment period.",
  "admin.mk.f10.title": "10. Price for access, communicate value",
  "admin.mk.f10.body":
    "Offer clear packages, sibling discounts and visible scholarships. Explain what is included (equipment, materials, certificates) so the price reads as an investment rather than a cost.",
  "admin.mk.f11.title": "11. Speak your community's languages",
  "admin.mk.f11.body":
    "Multilingual pages and materials reach families who are often underserved by STEM programs. Use the Translations tool so every campaign landing page is available in the languages your community speaks.",
  "admin.mk.f12.title": "12. Market responsibly to families",
  "admin.mk.f12.body":
    "Address messages to parents and guardians, collect data only from adults, follow children's privacy laws (such as COPPA or GDPR) and avoid pressure tactics. Ethical marketing is itself a trust signal.",
  "admin.mk.metrics": "Measure what matters",
  "admin.mk.m1": "Enquiries per channel (partners, search, social, referrals)",
  "admin.mk.m2": "Enquiry-to-trial and trial-to-enrollment conversion rates",
  "admin.mk.m3": "Cost per enrolled student by channel",
  "admin.mk.m4": "Retention from one stage to the next",
  "admin.mk.m5": "Parent satisfaction and referral rate after each term",
  "admin.mk.live": "Live from your enquiries: total %d, contacted %d (%d%%).",
} as const;

export type MessageKey = keyof typeof en;
