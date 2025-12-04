## Mac App Store Publishing Checklist for Todo Studio

This document tracks all the steps to publish your Electron app (**Todo Studio**) to the **Mac App Store**.

> Tip: Use the `[ ]` checkboxes below and tick them off as you complete steps.

---

### 1. Apple Developer Account & Tools

- [ ] **Apple Developer account**
  - **Go to**: `https://developer.apple.com`
  - **Goal**: Have an active paid Apple Developer Program account for the Apple ID you'll use to sign and publish the app.

- [ ] **Xcode installed on your Mac**
  - **Install from**: Mac App Store.
  - **Reason**: Includes command line tools, signing utilities and simulators.

- [ ] **Xcode Command Line Tools**
  - In Terminal:

    ```bash
    xcode-select --install
    ```

- [ ] **Sign in to Xcode with your Apple ID**
  - Open **Xcode → Settings → Accounts**.
  - Add your Apple ID and ensure it shows under “Team”.

---

### 2. App Identity & Basic Metadata

- [ ] **Choose your app name**
  - Example: `Todo Studio`.
  - This is what users will see in the Mac App Store.

- [ ] **Choose a unique Bundle ID**
  - Convention: `com.yourcompany.todostudio`.
  - You will use this **everywhere**: App IDs, signing, packaging.

- [ ] **Create an App ID in Apple Developer portal**
  - Go to: **Certificates, Identifiers & Profiles → Identifiers → +**.
  - Choose **App ID** (macOS / Mac App Store).
  - Set the Bundle ID (e.g., `com.yourcompany.todostudio`).
  - Enable capabilities you need (for a todo app, usually just basic ones, no special entitlements).

- [ ] **Create the app entry in App Store Connect**
  - Go to: `https://appstoreconnect.apple.com`.
  - Choose **My Apps → + → New App**.
  - Platform: **macOS**.
  - Bundle ID: select the one you just created.
  - Fill in the basic info (name, default language, SKU, etc.).

Record your chosen values here:

- **App name**: `Todo Studio`
- **Bundle ID**: `com.__________.todostudio`
- **SKU**: `todostudio-__________`

---

### 3. Certificates, Profiles & Signing

> These are required so macOS and the App Store trust your app.

- [ ] **Create a Mac App Store Distribution certificate**
  - In **Apple Developer → Certificates**.
  - Type: **Mac App Store** (or “Mac App Distribution” depending on UI).
  - Download the `.cer` file and double-click to add it to your Keychain.

- [ ] **(Optional but recommended) Create a Developer ID Application certificate**
  - Useful for distributing test builds outside the store if needed.

- [ ] **Create a macOS App Store provisioning profile**
  - In **Apple Developer → Profiles**:
    - Type: **Mac App Store**.
    - Select your App ID (`com.yourcompany.todostudio`).
    - Select your **Mac App Store Distribution** certificate.
    - Download and double-click the profile to install it.

---

### 4. Prepare the Electron App for Mac App Store (MAS)

This section assumes you will use **electron-builder**, which is the most common tool to package Electron apps for the Mac App Store.

- [ ] **Install electron-builder in this project**

  From project root (`/Users/nandhu/Electron`):

  ```bash
  npm install --save-dev electron-builder
  ```

- [ ] **Add build scripts to `package.json`**

  Under `"scripts"` add (names can be adjusted if you prefer):

  ```json
  "dist:mac": "electron-builder --mac dmg",
  "dist:mas": "electron-builder --mac mas"
  ```

- [ ] **Add basic electron-builder config**

  In `package.json`, add a `"build"` field (or `electron-builder.yml` if you prefer YAML). Example skeleton:

  ```json
  "build": {
    "appId": "com.yourcompany.todostudio",
    "productName": "Todo Studio",
    "mac": {
      "category": "public.app-category.productivity",
      "target": [
        "dmg",
        "zip"
      ]
    },
    "mas": {
      "category": "public.app-category.productivity",
      "entitlements": "entitlements.mas.plist",
      "entitlementsInherit": "entitlements.mas.inherit.plist"
    }
  }
  ```

  - Replace `com.yourcompany.todostudio` with your actual bundle ID.
  - You will create the `entitlements` files in the next step.

- [ ] **Create MAS entitlements files**

  In the project root, create:

  - `entitlements.mas.plist`
  - `entitlements.mas.inherit.plist`

  For a simple offline todo app, these can be very minimal. Example capabilities:

  - `com.apple.security.app-sandbox` = `true`
  - `com.apple.security.network.client` = `true` (if you ever sync to a backend)

  Fine-tune later based on App Store review feedback.

---

### 5. Build & Test Locally

- [ ] **Build a MAS-targeted binary**

  From the project root:

  ```bash
  npm run dist:mas
  ```

  - This should produce a `.pkg` or `.pkg` + `.app` in the `dist/` folder.

- [ ] **Install and test locally**
  - Open the built `.pkg` or `.app` on your Mac.
  - Verify:
    - The app launches correctly.
    - The todo UI works (add / edit / delete / complete).
    - Data persists between launches.

---

### 6. Upload to App Store Connect

- [ ] **Install Apple Transporter (or use Xcode Organizer)**
  - From the Mac App Store, install **Transporter**, or:
  - Use **Xcode → Window → Organizer** for uploading builds.

- [ ] **Archive / Upload**
  - Use **electron-builder** output (`.pkg` or `.app` signed with MAS identity).
  - Transporter:
    - Drag the `.pkg` into Transporter.
    - Click **Deliver** and fix any validation issues listed.

- [ ] **Confirm build appears in App Store Connect**
  - Go to **App Store Connect → My Apps → [Your App] → TestFlight / Activity**.
  - Ensure the new build is visible and processed.

---

### 7. App Store Listing & Submission

- [ ] **Prepare assets**
  - App icon (512x512+), screenshots for various screen sizes, promotional text.

- [ ] **Fill out App Store metadata**
  - In **App Store Connect → My Apps → [Your App]**:
    - Description, keywords, support URL, marketing URL.
    - Age rating, pricing, and region availability.

- [ ] **Attach the build to a version**
  - Under your macOS app version, select the processed build from the list.

- [ ] **Submit for review**
  - Click **Submit for Review** and resolve any warnings.

- [ ] **Track review status**
  - Keep an eye on review notes and respond if Apple requests changes.

---

### 8. After Approval

- [ ] **Announce the release**
  - Share the Mac App Store link with your users.

- [ ] **Monitor crashes and feedback**
  - Integrate a crash/analytics tool if desired (must comply with App Store rules).

- [ ] **Plan updates**
  - Keep this checklist for future releases: bump version, rebuild, re-upload, and re-submit.

---

### Notes / Customization Log

Use this section to jot down any project-specific decisions or changes (for future you or collaborators):

- **Electron version**: (current in `package.json`)
- **electron-builder version**: (after you install it)
- **Special entitlements enabled**:
  - …
- **Review feedback from Apple**:
  - …


