# Dave Adullam: photography website with admin (Next.js)

## Run on your computer
    npm install
    cp .env.example .env.local     # set your own unique password after ADMIN_PASSWORD=
    npm run dev

Website: http://localhost:3000  |  Admin: http://localhost:3000/admin

## Put it online (Vercel)
1. Push this folder to GitHub and import it at vercel.com.
2. Project > Settings > Environment Variables: add `ADMIN_PASSWORD` (10+ characters, unique).
3. Project > Storage: create a **Blob** store with **public** access and connect it to the project.
4. Redeploy. Visit `your-site/admin`.

Without step 3 the site works, but the admin cannot save.
Edits made on your computer are stored in `data/` and `public/uploads/`; they are not copied to the live site.

## What the admin edits
All wording, menu names, logo, colours, hero slides, photos, videos, services, clients, FAQs,
testimonials, contact details, and switches to show sections or turn animations off.
Page layout and fonts are changed in the code.

## Before publishing
- Check the draft FAQ answers.
- Share all three Drive videos with "Anyone with the link".
- Confirm you may name each client and publish each person's photo.
