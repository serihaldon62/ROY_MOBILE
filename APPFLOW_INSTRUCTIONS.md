# Ionic Appflow Guide (iOS Build without Mac)

Since you don't have a Mac, **Ionic Appflow** is the best solution to build your iOS app in the cloud.

## Prerequisites
1.  **Git Repository**: Your code must be hosted on a service like **GitHub**, **GitLab**, or **Bitbucket**.
2.  **Ionic Account**: You need a free account at [ionic.io](https://ionic.io/).

## Step-by-Step Instructions

### 1. Push Your Code to GitHub
(If you haven't already)
- Create a new repository on GitHub.
- Push your current project code (`C:\Users\jukka\roy_19012026_mobile\store-flow-now`) to that repository.
  ```bash
  git remote add origin <your-github-repo-url>
  git branch -M main
  git push -u origin main
  ```

### 2. Set Up Ionic Appflow
1.  Go to [dashboard.ionicframework.com](https://dashboard.ionicframework.com/signup) and sign up.
2.  Click **"New App"** -> **"Import app"**.
3.  Choose **"Capacitor"** if asked (or it might auto-detect).
4.  Connect your **GitHub** account and select the repository you just pushed.

### 3. Create an iOS Build
1.  Once the app is imported, go to the **"Builds"** tab in the Appflow dashboard.
2.  Click **"New Build"**.
3.  Select **Target Platform**: `iOS`.
4.  Select **Build Type**:
    - **Development**: Good for testing on your own device (requires an Apple Developer account certificates).
    - **App Store**: For final release.
5.  Click **"Build"**.

### 4. Download and Install
- Appflow will compile the app on their Mac servers.
- Once finished, you can download the `.ipa` file.
- **Note**: Installing the `.ipa` on your iPad requires signing it with an Apple Developer Account. You can use tools like **AltStore** (on Windows) to install it if you don't have a paid developer account yet, or use **TestFlight** if you do.

> [!TIP]
> **Apple Developer Account**: To strictly follow iOS rules, you eventually need an Apple Developer Program membership ($99/year) to sign apps properly for the App Store or generic installation.
