# Build and Deployment Guide

This guide provides instructions for building and deploying the Clinic Management React application.

## Prerequisites

- Node.js and npm installed on your system.
- Access to the application source code.

## Building the Application

1. **Install Dependencies**:
   ```
   npm install
   ```

2. **Build the Application**:
   ```
   npm run build
   ```

3. **Check for Errors**:
   - If the build fails with errors, contact the developer for assistance.
   - If the build completes successfully, proceed to deployment.

## Deployment

1. **Locate Build Files**:
   - The build files are generated in the `build` folder.

2. **Deploy Build Files**:
   - Copy the contents of the `build` folder to your web server.

3. **Copy Public Files**:
   - Ensure that any additional public files (e.g., static assets) are also copied to the server.

4. **Configure Environment**:
   - Modify the `.env.json` file on the server to match your service API URL.
   - Update the `apiUrl` field with the correct API endpoint.
   - Adjust the `facilityId` if necessary for your deployment.

## Post-Deployment

- Verify that the application loads correctly on the server.
- Test key functionalities to ensure everything is working as expected.