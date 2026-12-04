# Putting Youth Game Hub on the web (free)

The church-computer setup does not change. "Start Game Hub.bat" works exactly as before.
These steps add a website copy that any ward can use, with room codes.

## 1. GitHub (stores the code, free)
1. Make an account at https://github.com (or sign in).
2. Click **+** (top right), then **New repository**.
   - Name: `youth-game-hub`
   - Choose **Private**
   - Leave every "Add a README / .gitignore / license" box **unchecked**
   - Click **Create repository**
3. Copy the address it shows, like `https://github.com/YOUR-NAME/youth-game-hub.git`.
4. Give that address to Claude, who uploads ("pushes") the code. A GitHub sign-in window pops up once.

## 2. Render (runs the website, free)
1. Make an account at https://render.com. Choose **Sign in with GitHub**.
2. Click **New +**, then **Blueprint**. Pick the `youth-game-hub` repository and allow Render to read it.
3. Render reads `render.yaml` and sets everything up. Click **Apply** (or **Deploy**).
4. Wait about 2–5 minutes. You get an address like `https://youth-game-hub.onrender.com`.

## 3. Using the website
- **Big screen:** open the address and pick a game. You get a 4-letter **room code**, shown in the bottom-left corner.
- **Phones:** scan the QR code, or go to `your-address/join` and type the code.
- **Install as an app:** on a phone, open the address, then choose "Add to Home Screen" (iPhone: Share button; Android: menu ⋮ → Install app).

## Things to know about the free plan
- When nobody has used the site for 15 minutes it goes to sleep. The first visit after that takes 30–60 seconds to wake it. **Open the site on the big screen a minute before the activity.**
- Restarting the site (after an update, or now and then) ends all open rooms. Hosts just reload and get a new code.
- Rooms close by themselves after 12 hours unused.
- On the website you can't upload new pictures or songs from the host screen. Add them on the church computer, then publish an update.

## Updating the website later
Make changes on the computer as usual, then ask Claude to "commit and push". Render updates the site by itself in a few minutes.
