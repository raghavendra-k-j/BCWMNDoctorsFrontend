Zoom Video SDK for web
Beginning in December 2025, Zoom will end support for Windows 32-bit and Chrome 32-bit.

With the Zoom Video SDK for web, you can build custom video experiences with Zoom's core technology using WebAssembly or WebRTC. The SDK supports Angular, React, Vue.js, and other JS frameworks.

Build with the Video SDK UI Toolkit to get started quickly with a prebuilt video chat user interface.
Get started with the Video SDK for web to create a custom user interface with features such as transcription and translation.
UI Toolkit quick starts
GitHub links for sample apps using the UI Toolkit for web.

Angular
Angular

React
React

Vue
Vue

JavaScript
JavaScript

Video SDK quick starts
Blogs for full-stack sample apps for the Video SDK for web.

React (Next)React (Next)
React (Next)

Vue (Nuxt)Vue (Nuxt)
Vue (Nuxt)

Svelte (SvelteKit)
Svelte (SvelteKit)

Solid (SolidStart)
Solid (SolidStart)

Angular (Analog)Angular (Analog)
Angular (Analog)

JavaScript (client-only)
JavaScript (client-only)


See Video SDK Plans & Pricing for Developer for pricing.

From the developer blog



Docs
/
Video SDK
/
Web
/
Get started
Get started
Use the Zoom Video SDK UI Toolkit, a prebuilt user interface, to include the Video SDK in your application or integrate Video SDK directly to customize the experience yourself.

Prebuilt user interface
The Zoom Video SDK UI Toolkit is a prebuilt user interface that you can use to quickly add Video SDK to your app.

Get your credentials.
Install the UI Toolkit in your app.
See the documentation for details on how to start and join sessions and use the prebuilt Video SDK features. The UI Toolkit is all you need to run the Video SDK in your app.

Custom user interface
For a more sophisticated integration, you can integrate the SDK and features directly into your app. To get started, install the Video SDK for web via npm or the Video SDK CDN.

Install from npm
Install from CDN
To install the Video SDK via npm, from the terminal in your project directory, run:

$ npm install @zoom/videosdk --save
After you've installed from npm, import ZoomVideo in the component file where you want to use the Video SDK:

import ZoomVideo from '@zoom/videosdk'
A Video SDK session connects up to 1,000 users for realtime, two-way communication. Zoom creates sessions on demand; they don't need to be scheduled. A user can be in one session per browser tab at a time.

Start and join sessions
To start and join sessions, after you've installed the Video SDK, create the client, init the Video SDK, and declare a variable called stream. Then, call the join function and pass in a session name, Video SDK JWT, username, and sessionPasscode. After joining the session, define stream to client.getMediaStream(). You'll use this namespace to build out features.

Using .then
Using await
import ZoomVideo from '@zoom/videosdk'

var client = ZoomVideo.createClient()
var stream

client.init('en-US', 'Global', { patchJsMedia: true }).then(() => {
  client
    .join('sessionName', 'VIDEO_SDK_JWT', 'userName', 'sessionPasscode')
    .then(() => {
      stream = client.getMediaStream()
    })
})
The session begins when the first user joins.
The session name must match the tpc in the Video SDK JWT.
The host of the session is the user with a role set to 1 in the Video SDK JWT.
The sessionPasscode is optional, but if set for a session, it's required for other users joining that session.
See Sessions for details about the session lifecycle, including best practices for pre-session, in-session, and post-session, how to leave and end sessions, and managing user roles and actions. See Handle events for how to best use event listeners.

See the sample for an example of a simple implementation.

Video SDK for web sample
Add features
Add features such as video, audio, screen sharing, chat, and more.

Use of this SDK is subject to our Video SDK Terms of Service. See Video SDK Plans & Pricing for Developer for pricing.

Next steps
Sessions
Video
Audio
Screen sharing
Chat




Sessions
A Video SDK session connects up to 1,000 users for realtime, two-way communication. Zoom creates sessions on demand; they don't need to be scheduled. A user can be in one session per browser tab at a time. You can run an unlimited amount of sessions concurrently.

Install the Video SDK, then start and join sessions to use video, audio, and other features. Once the session is over, leave or end it.

Life cycle of a Video SDK experience
The life cycle of a Video SDK session includes the following stages for a successful user experience.

Pre-session - Things that should happen before a session starts.
In session - How to make the session state clear to users and handle any connection issues that may occur.
Post-session - How to make it clear to all users when they've left the session, when others have left the session, or that the session has ended, and how to clean up the Video SDK for post-session workflows or new session joins.
Pre-session
Before you start development, be sure to use the latest version of the Video SDK for the most recent improvements and bug fixes. We suggest highlighting to your users to always use the latest version of their device's operating system and the latest version of their browsers.

Angular framework note: Angular has an edge case with change detection where you must run the Video SDK outside the Angular zone. See Using Angular for details.

Audio, video, and network tests
Before joining a session, you can show a preview flow where you let the user test their camera, microphone, and speaker (if supported by the browser). This allows them to accept the browser permission of accessing their mic and camera, and can even allow them to pre-select which camera and microphone they'd like to use in the session.

Audio, video, and speaker test screen
We also suggest adding a network strength test (see example on Stack Overflow) to your preview page if you'd like to show the user their network strength to help set expectations of how the service quality will function.

Network strength indicator
You can also use Zoom Probe SDK for web to check if audio and video hardware, network, and Zoom infrastructure offers the best experience for your users.


For example, integrate it into your solution to enable users to test their microphone, speaker, and video settings before joining a session, or to investigate customer issues such as as blurry video, choppy audio, and poor network connectivity.

Preload assets and check support
Before you start a session, we recommend that you preload the Zoom WebAssembly assets when the users first visit the webpage. This will make calling the join function must faster when the user joins the session, as the WebAssembly dependencies will already be ready. Be sure to await the init function before calling the join function.

As a best practice, before calling the init function, we recommend that you check whether the device supports the core feature you are building for, like video, audio, or screen (screen sharing), by calling the ZoomVideo.checkSystemRequirements() function. See browser support for details.

In session: Start and join sessions
To start and join sessions, after you've installed the Video SDK, create the client, init the Video SDK, and declare a variable called stream. Then, call the join function and pass in a session name, Video SDK JWT, username, and sessionPasscode. After joining the session, define stream to client.getMediaStream(). You'll use this namespace to build out features.

Using .then
Using await
import ZoomVideo from '@zoom/videosdk'

var client = ZoomVideo.createClient()
var stream

client.init('en-US', 'Global', { patchJsMedia: true }).then(() => {
  client
    .join('sessionName', 'VIDEO_SDK_JWT', 'userName', 'sessionPasscode')
    .then(() => {
      stream = client.getMediaStream()
    })
})
The session begins when the first user joins.
The session name must match the tpc in the Video SDK JWT.
The host of the session is the user with a role set to 1 in the Video SDK JWT.
The sessionPasscode is optional, but if set for a session, it's required for other users joining that session.
init parameters and options
init is a promise function that must resolve before resolving the join function. If you call the join function before the init function promise has resolved, the Video SDK won't work and will throw an error.
patchJsMedia handles how the SDK updates Video SDK media dependencies. Set to true to automatically receive non-breaking enhancements and fixes. Note that you still must update to the latest version of the SDK to keep up with all enhancements and bug fixes.
stayAwake prevents devices from sleeping while the user is in a session.
leaveOnPageUnload - removes the user from the session when they refresh or close the page, so that the user doesn't still appear to be in the session when they close the browser tab instead of pressing the button to leave the session.
See InitOptions for more.

join parameters
Start a session with the join function. Pass in a session name, Video SDK JWT, user name, and a session password. To specify the host of the session, pass role 1 into the Video SDK JWT. If multiple users use role 1, the first to join will be the host and others will be managers. See user roles and actions for details. To join session users, pass role 0 into the Video SDK JWT.

Parameter	Required	Parameter Description
topic	Yes	The name of the session you are creating or joining. Should be alphanumeric with a max-length of 150 characters. It can include symbols and the space character. Session names are case insensitive (they are all converted to lowercase). This must match the tpc value in the SDK JWT payload.
token	Yes	JWT token generated from your SDK credentials. See Authorize for details.
userName	Yes	Display name of the user shown in the session. If empty, the name is displayed as the string "null". Max 200 characters. Values longer than 200 characters are truncated without error.
sessionPassword	No, unless set by the host.	Password for session. If set, the session will be private and can only be joined if the user provides a valid password. If not set, the session will be public for anyone in your account and users only need to use the topic to join. The field has a max-length limit of 10 characters, printable ASCII characters only (ch >= 32 && ch < 127).
sessionIdleTimeoutMins	No	The number of minutes a session can remain idle (with only one participant present and no cloud recording) before it automatically ends. The default is 40 minutes. This setting applies only when the host is the sole participant; otherwise, the default timeout applies.
See join in the Video SDK reference for details.

Post-session: Leave and end session
To leave a session, call the client.leave() function. When the last participant leaves, the session will end.

client.leave()
To end a session, call the client.leave() function and pass in true. Only the host can end a session with users present.

client.leave(true)
Add a notification when a host ends a session to inform users why the session ended.

Show a notification when the session ends
Note: If the user exits by closing the browser, tab, force-closes the app, or runs out of battery, handle with leaveOnPageUnload.

Clean up the Video SDK
After the session has ended, you should also stop rendering the videos and call destroyClient to destroy the SDK so it can be used again if needed.

User roles and actions
People in a session can hold one of the following roles: host, manager, or participant.

Host
The user with the host role_type is the host of the session.

A host of the session has the following privileges.

View information of users in the session.
Change the display name of a user in the session.
Mute or unmute a user's audio.
Transfer the host role to someone else in the session.
Promote another user to be a manager of the session.
Remove participants from the session.
Revoke manager privilege from a user.
Start a live stream.
Prevent other users from sharing their screen (lock screen).
End the session.
Manager
The manager or co-host role can be assigned to a participant by the host to help the host to manage the session participants.

A manager of the session is assigned the following subset of the host privileges.

Remove participants from a session.
Change the display name of a user in the session.
Mute or unmute a user's audio.
Prevent other users from sharing their screen (lock screen).
Participant
A regular user who joins the session without host or manager permission. A participant has privileges to view their own information as well as the information of other users.

User list
We recommend listing the users who are connected to the session and a user count so that other users can see who they are in a session with.

We also recommend adding their video, audio, and screen share state next to their names so that you can see their state. This is helpful when a user cannot be heard, but they are actually muted. If you can see their audio status is muted, you can tell them that they need to unmute to be heard.

Show user list and audio video statuses
See the VideoClient namespace reference documentation to learn more about managing host, co-host (manager), and user roles.

Add features
Now that you have added sessions to your integration, you can add Video SDK features such as video, audio, screen sharing, chat, and more. See the VideoClient namespace in the Video SDK Reference for details on all available methods and callbacks.

Next steps
Video
Audio
Screen sharing
Chat
GitHub
Youtube
Developer Forum
Help
Copyright ©2025 Zoom Communications, Inc. All rights reserved.
Terms · Privacy Policy · API Terms of Use · 



Event handling
Quick local integration (React) — demo components
------------------------------------------------
This project includes a simple demo integration that covers the first steps of a Zoom Video SDK flow:

- Pre-session: ask camera and microphone permission and show a local preview (`PreSession.tsx`).
- Join session & render users: join a session with `topic` and `Video SDK JWT`, start audio/video, and render local and remote video tiles (`Session.tsx`).
 - Controls: toggle camera/mic, switch devices, and leave session (`Controls.tsx`).
 - Participants panel: shows a list of participants and their mic/video statuses (`ParticipantsPanel.tsx`).
 - VideoGrid + VideoTile components: attach/detach zoom video elements and present them using native SDK video elements and a simple responsive grid (`VideoGrid.tsx`, `VideoTile.tsx`).

How to use
- Ensure `@zoom/videosdk` is installed. (It is included in `package.json` for this project.)
- Visit the Video Call page (`app/features/videocall/page.tsx`) and paste your Video SDK JWT and Topic into the Join Session UI.
- Click **Request Permission & Preview** in the Pre-session area to grant camera & microphone permission and preview their stream.
- Click **Join** to join a session, start audio/video, and show participants' video tiles.
 - Use Controls to toggle and switch devices during the session.

Notes:
- A valid Video SDK JWT is required to join a session. In production, create tokens via a secure server (see official docs for building tokens). This demo expects you to paste a token for testing.
- The demo shows a minimal set of events: `user-added`, `user-removed`, and `peer-video-state-change`. It attaches/detaches DOM nodes directly using the SDK API for `attachVideo()` and `detachVideo()`.

You must handle these audio, video, share, and other events for the best user experience and to prevent edge cases.

For example, add some sort of notification when a user joins or leaves so that other users are aware. This is especially important if you are rendering less videos or “users” in your video layout than users who are present in the session.

Show a notification when a user joins or leaves
Subscribe to events using the on method and unsubscribe using the off method.

Session events
Use session events to be notified of connection and user events.

Connection issues and host ended session
Use the connection-change event listener to detect when the host ended a session, the SDK kicked a user from a session, or the session had connection issues.

This crucial event sends a notification of the session's status. For example, if the session reconnects due to network issues or if the host ends the session and it closes. This helps inform both the user with connection issues and the other participants in the session that the user is experiencing problems and attempting to reconnect due to poor signal strength.

The payload structure for this event is as follows:

{
  /**
   * Connection state.
   */
  state: ConnectionState;
  /**
   * Reason for the change.
   */
  reason?: ReconnectReason | ClosedReason;
  /**
   * If the reason is `JoinSubsession` or `MoveToSubsession`, this is the subsession name.
   */
  subsessionName?: string;
  /**
  * Error code if the state is 'Fail'
  */
  errorCode?:number; 
}
ConnectionState can have the following values:

enum ConnectionState {
  /**
   * Connected.
   */
  Connected = 'Connected',
  /**
   * Reconnecting (usually occurs in failover).
   */
  Reconnecting = 'Reconnecting',
  /**
   * Closed.
   */
  Closed = 'Closed',
  /**
   * Failed.
   */
  Fail = 'Fail',
}
We recommend listening for the connection-change event and handling each connection state as follows:

client.on('connection-change', (payload) => {
  if (payload.state === ConnectionState.Closed) {
    /**
     * Session ended by the host or the SDK kicked the user from the session
     * (use `payload.reason` to see why the SDK kicked the user).
     **/
  } else if (payload.state === ConnectionState.Reconnecting) {
    /**
     * The client-side connection to the server was lost (e.g., when driving through a tunnel) and will attempt to reconnect for a few minutes.
     * Alternatively, if the user joins or leaves a subsession, use `payload.subsessionName` to retrieve the subsession name.
     */
  } else if (payload.state === ConnectionState.Connected) {
    /**
     * SDK connected the session successfully.
     */
  } else if (payload.state === ConnectionState.Fail) {
    /**
     * SDK join session failed, use `payload.errorCode` and `payload.reason` to find out why.
     */
  }
});
user-added | user-removed | user-updated
The user-added and user-removed events allow you to track when users join or leave the session. You can use them as follows:

client.on('user-added', (payload) => {
  payload.forEach((item) => {
    console.log(`${item.userId} joined the session.`);
  });
});

client.on('user-removed', (payload) => {
  payload.forEach((item) => {
    console.log(`${item.userId} left the session.`);
  });
});

/**
* If you don't need to track individual users and just want the latest user list, 
* call `client.getAllUser()` within these callbacks.
*/
The user-updated event is also useful for tracking changes to users' video or microphone states. It can be especially helpful when a user is reconnecting to a session and others in the session can’t hear their audio or see their video.

isInFailover
The isInFailover object is part of the participant interface. Track changes using the isInFailover property:

client.on('user-updated', (payload) => {
  payload.forEach((item) => {
    console.log(`${item.userId} properties were updated.`);
  });
});
If isInFailover is true, the user is not connected and will be removed from the session in two (2) minutes. We recommending showing something in your user interface so that others will know the user is no longer connected.

Media events
Use media events to be notified of device, media, and network changes.

device-change
This event triggers when a device (camera, microphone, or speaker) is plugged in or unplugged. This allows you to update the device selection UI accordingly:

client.on('device-change', () => {
  const cameras = stream.getCameraList();
  const microphones = stream.getMicList();
  const audioSpeakers = stream.getSpeakerList();
  const activeCamera = stream.getActiveCamera();
  const activeMic = stream.getActiveMicrophone();
  const activeSpeaker = stream.getActiveSpeaker();
  /**
   * If your UI provides a device selection list, update it with the new data.
   */
});
device-permission-change
This event notifies you when the browser changes the device permission status (for example, microphone or camera access). Some browsers persist the permission decision, while others, like Safari, require users to grant permission every time. This event can help you prompt users when permissions are denied or blocked.

client.on('device-permission-change', (payload) => {
  const { name, state } = payload;
  /**
   * name contains 'microphone' or 'camera'
   * state contains 'denied', 'granted' or 'prompt'
   * */
  if (state === 'denied') {
    /**
     * Show a prompt guiding users to grant permission.
     */
    console.warn(`${name} permission is denied, please grant it`);
  }
});
active-media-failed
Even though the Video SDK handles many media stream exceptions, some cases—such as denied permissions, device issues, or memory constraints—require user intervention. The active-media-failed event provides detailed error information (including the exception type, error code, and suggested actions) to help developers diagnose and resolve these issues.

See the following error codes and suggested actions.

Audio exceptions
Exception	Error code	Suggested action
ActiveMediaFailedCode.AudioConnectionFailed	101	Refresh the browser to reconnect.
ActiveMediaFailedCode.AudioStreamEnded	102	Refresh the browser; the audio stream was interrupted (possibly due to device issues or another app).
ActiveMediaFailedCode.MicrophonePermissionReset	103	Grant the necessary microphone permissions.
ActiveMediaFailedCode.AudioStreamFailed	104	Close all browsers and rejoin the session.
ActiveMediaFailedCode.MicrophoneMuted	105	Unmute the mic via system or browser settings.
ActiveMediaFailedCode.AudioStreamMuted	106	The microphone was temporarily occupied and then released, typically due to scenarios like answering a phone call or another application using the microphone. Prompt the user to click on the page so that the SDK can restore audio.
ActiveMediaFailedCode.AudioPlaybackInterrupted	107	The audio playback of other users in the session was interrupted by the system. Prompt the user to click on the page to resume audio playback.
Video exceptions
Exception	Error code	Suggested action
ActiveMediaFailedCode.VideoConnectionFailed	201	Refresh the browser.
ActiveMediaFailedCode.VideoStreamEnded	202	Refresh the browser; the camera stream may have been blocked.
ActiveMediaFailedCode.CameraPermissionReset	203	Grant camera permission.
ActiveMediaFailedCode.WebGlContextInvalid	204	(WASM video only) Issue with the canvas required for video rendering. This could be due to using an incorrect canvas element or the browser not supporting WebGL rendering. Verify the canvas element or browser compatibility for WebGL.
ActiveMediaFailedCode.WasmOutOfMemory	205	Close all browsers and rejoin the session.
ActiveMediaFailedCode.VideoStreamFailed	206	Close all browsers and rejoin the session.
ActiveMediaFailedCode.VideoStreamMuted	207	The camera was temporarily occupied and then released. Prompt the user to click on the page so that the SDK can restore video.
Screen share exception
Exception	Error code	Suggested action
ActiveMediaFailedCode.SharingStreamFailed	301	Close all browsers and rejoin the session.
Example
client.on('active-media-failed', (payload) => {
  const { code, message } = payload;
  const {
    MicrophoneMuted,
    AudioStreamMuted,
    AudioPlaybackInterrupted,
    CameraPermissionReset,
    MicrophonePermissionReset,
  } = ActiveMediaFailedCode;
  if (
    [
      CameraPermissionReset,
      MicrophonePermissionReset,
      MicrophoneMuted,
    ].includes(code)
  ) {
    /**
     * Guide the user to grant the camera/microphone permission.
     * For example, display a modal directing them to the settings page.
     */
  } else if ([AudioStreamMuted, AudioPlaybackInterrupted,VideoStreamMuted].includes(code)) {
    /**
     * Prompt the user to click anywhere on the page to resume audio playback.
     * For example, use a toast notification.
     */
  } else {
    /**
     * Display a modal notifying the user of the stream failure,
     * using `message` as a description, along with a button to refresh the page.
     */
  }
});
current-audio-change
While the user-updated event captures general changes in a user's audio status (such as joining, leaving, or muting), the current-audio-change event provides more detailed context. It includes the specific reason for leaving audio or being muted.

Use current-audio-change to determine when and why the user left audio. For example, to take a phone call, described by LeaveAudioSource.

client.on('current-audio-change', (payload) => {
  const { action, source } = payload;
  if (action === AudioChangeAction.Leave) {
    if (
      source === LeaveAudioSource.EndedBySystem ||
      source === LeaveAudioSource.MicrophoneError
    ) {
      /**
       * Display a message to the user that the audio has ended due to a system error or microphone error.
       */
    }
  } else if (action === AudioChangeAction.Muted) {
    if (
      source === MutedSource.PassiveByMuteOne ||
      source === MutedSource.PassiveByMuteAll
    ) {
      /**
       * Display a message to the user that the audio has been muted by the host.
       */
    }
  }
});
auto-play-audio-failed
Due to browser privacy policies, audio auto-play requires user interaction. If stream.startAudio is called immediately upon joining a session, it might fail. Use the auto-play-audio-failed event to get notified of this issue so you can prompt users to interact with the page to restore audio.

client.on('auto-play-audio-failed', () => {
  /**
   * Prompt the user to click anywhere on the page to resume audio playback.
   * For example, display a toast notification with guidance.
   */
});
video-aspect-ratio-change
The aspect ratio of the captured video may vary by device. Although we recommend setting the video player's aspect ratio to 16:9, discrepancies can occur if the sender's ratio differs. The video-aspect-ratio-change event allows you to dynamically adjust the rendering aspect ratio to match the sender's.

client.on('video-aspect-ratio-change', (payload) => {
  /**
   * This event is only triggered when the render aspect ratio differs from the sending aspect ratio,
   * so it is not expected to fire frequently.
   */
  const { userId, aspectRatio } = payload;
  /**
   * Locate the corresponding video-player element.
   * This example uses a query selector; in production, you might maintain a map of user IDs to video-player elements.
   */
  const videoPlayerElement = document.querySelector(
    `video-player[node-id="${userId}"]`
  );
  if (videoPlayerElement) {
    videoPlayerElement.style.aspectRatio = aspectRatio;
  }
});
network-quality-change
Unstable network conditions are a key factor affecting the audio/video experience. Displaying both the local and remote users’ network status can help all users understand and anticipate potential quality issues. This event provides real-time updates on network quality changes.

client.on('network-quality-change', (payload) => {
  /**
   * `type`: 'uplink' or 'downlink'
   * `level`: numeric value where:
   *      0,1 = poor quality,
   *      2 = normal,
   *      3,4,5 = good quality.
   */
  const {userId, type, level} = payload;
  /**
   * We recommend using a cellular signal-style icon to represent the network quality visually.
   */
  console.log(`User ${userId} ${type} network quality changed to ${level} `);
});
See network quality for more examples.

speaking-while-muted
This feature helps prevent awkward communication gaps and improves meeting flow by ensuring users know when they need to unmute themselves.

Use the speaking-while-muted event listener to detect when a user attempts to speak while their audio is muted. This event triggers when the SDK detects audio input from the user's microphone while their audio stream is muted, preventing situations where users are unaware they cannot be heard by other participants.

We recommend implementing this event listener to provide real-time feedback, improving user experience by immediately alerting users when they speak while muted.

client.on('speaking-while-muted', () => {
  // Display a notification to inform the user they are speaking while muted.
  // Show a toast message with an unmute button for a quick solution.
  showNotification('You are speaking while muted. Click to unmute.', {
    action: () => client.unmuteAudio()
  });
});
GitHub
Youtube
Developer Forum
Help
Copyright ©2025 Zoom Communications, Inc. All rights reserved.
Terms · Privacy 



Docs
/
Video SDK
/
Web
/
Video
/
Core features
Core features
See the following core features for video such as how to start and stop video, switch cameras, render remote videos, multiple videos, and render active speaker. Then see the other sections to learn how to add virtual background, Pan, Tilt, Zoom (PTZ) camera controls, a second camera, picture-in-picture, the ability to play a video media file, and rounded corners for video.

Start video
You can start and render video using individual HTML elements. The startvideo function prompts the browser to ask for camera permissions. Be sure to tie the startVideo function to a user button click or the browser could block access to the camera. Once the user grants camera permission to the browser, you can attach the self view video within the video container.

<video-player-container></video-player-container>
/* adjust the CSS to your liking */

video-player-container {
  width: 100%;
  height: 1000px;
}

video-player {
  width: 100%;
  height: auto;
  aspect-ratio: 16/9;
}
Using .then
Using await
stream.startVideo().then(() => {
  stream.attachVideo(client.getCurrentUserInfo().userId, RESOLUTION).then((userVideo) => {
    document.querySelector('video-player-container').appendChild(userVideo)
  })
})
The video will always be rendered in a 16:9 ratio.
You can crop the HTML video element using CSS or JavaScript to shape the video how you'd like.
You can send up to two video streams per connected user. To send a second camera stream use the screen share channel. Zoom renders the self view on the video element depending on the device and browser.
Stop video
To stop your video, call stopVideo and detach the video from the DOM.

Using .then
Using await
stream.stopVideo().then(() => {
  stream.detachVideo(USER_ID)
})
Switch camera
To switch the camera input, get the list of cameras, then pass in a deviceId to the switchCamera function.

let cameras = stream.getCameraList()

stream.switchCamera(cameras[1].deviceId)
Mobile browser cameras
Specifying mobile or tablet browser cameras is different from desktop browsers. Mobile browsers and WebRTC only support the built-in front and back cameras and not external USB cameras.

To specify the mobile or tablet browser camera, you must use the facingMode of either user for the front camera, or environment for the back camera (instead of the deviceId).

By default, the SDK uses the front camera. If the mobile device is rotated, the camera will automatically rotate.

var mobileDevice;

if(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
    mobileDevice = true
}

if(videoDevices.length && mobileDevice) {
    videoDevices = [{
        label: 'Front Camera',
        deviceId: 'user'
    },
    {
        label: 'Back Camera',
        deviceId: 'environment'
    }]
}

// front camera
localVideoTrack.switchCamera(videoDevices[0].deviceId)

// back camera
localVideoTrack.switchCamera(videoDevices[1].deviceId)
Render remote videos
You can render up to 25 videos at a time on desktop browsers and 9 videos on mobile browsers. For WebAssembly video, enable SharedArrayBuffer or without SAB, set the enforceMultipleVideos init option to true. You can show additional videos using pagination. The maximum rendering video quality on web is 720p. No additional requirements for WebRTC.

Zoom offers an attach mechanism to render videos, which allows you to render videos on individual HTML elements within a container.

<video-player-container></video-player-container>
Adjust the CSS to your liking.

video-player {
  width: 25%;
  height: auto;
  aspect-ratio: 16/9;
}
When a participant turns their video on or off, you will receive the peer-video-state-change event. To start or stop rendering the video of a participant, call attachVideo or detachVideo respectively.

client.on('peer-video-state-change', (payload) => {
  if (payload.action === 'Start') {
    // a user turned on their video, render it
    stream.attachVideo(payload.userId, 3).then((userVideo) => {
      document.querySelector('video-player-container').appendChild(userVideo)
    })
  } else if (payload.action === 'Stop') {
    // a user turned off their video, stop rendering it
    stream.detachVideo(payload.userId)
  }
})
When a participant joins for the first time, you can add logic to check if there are remote participant videos already being sent, and if there are, you can render them.

client.join(topic, token, userName, password).then(() => {
  stream = zoomVideo.getMediaStream()
  client.getAllUser().forEach((user) => {
    if (user.bVideoOn) {
      stream.attachVideo(user.userId, 3).then((userVideo) => {
        document.querySelector('video-player-container').appendChild(userVideo)
      })
    }
  })
})
Video pagination example
You can render user videos on individual HTML elements. This allows dynamic video layouts like cropping, different ratios, adding border radius, and more. This example shows how you would render four videos at a time, with eight participants in the session, assuming all users have their cameras on.

Render the first four videos on a single participant's container:

<video-player-container></video-player-container>
video-player-container {
  width: 100%;
  height: 1000px;
  display: flex !important;
  flex-wrap: wrap;
  align-content: baseline;
}

video-player {
  width: 100%;
  height: auto;
  flex: 0 0 50%;
  aspect-ratio: 16/9;
}
let participants = client.getAllUser()

stream.attachVideo(participants[0].userId, 3).then((userVideo) => {
  document.querySelector('video-player-container').appendChild(userVideo);
})

stream.attachVideo(participants[1].userId, 3).then((userVideo) => {
  document.querySelector('video-player-container').appendChild(userVideo);
})

stream.attachVideo(participants[2].userId, 3).then((userVideo) => {
  document.querySelector('video-player-container').appendChild(userVideo);
})

stream.attachVideo(participants[3].userId, 3).then((userVideo) => {
  document.querySelector('video-player-container').appendChild(userVideo);
})
Zoom Video SDK for Web example grid
Render the next four videos after a button click.

function nextVideos() {
  // stop rendering the current 4 videos
  stream.detachVideo(participants[0].userId)
  stream.detachVideo(participants[1].userId)
  stream.detachVideo(participants[2].userId)
  stream.detachVideo(participants[3].userId)

  // render the next 4 videos
  stream.attachVideo(participants[4].userId, 3).then((userVideo) => {
    document.querySelector('video-player-container').appendChild(userVideo)
  })

  stream.attachVideo(participants[5].userId, 3).then((userVideo) => {
    document.querySelector('video-player-container').appendChild(userVideo)
  })

  stream.attachVideo(participants[6].userId, 3).then((userVideo) => {
    document.querySelector('video-player-container').appendChild(userVideo)
  })

  stream.attachVideo(participants[7].userId, 3).then((userVideo) => {
    document.querySelector('video-player-container').appendChild(userVideo)
  })
}
Zoom Video SDK for Web example grid
Render the previous four videos after a button click.

function previousVideos() {
  // stop rendering the current 4 videos
  stream.detachVideo(participants[4].userId)
  stream.detachVideo(participants[5].userId)
  stream.detachVideo(participants[6].userId)
  stream.detachVideo(participants[7].userId)

  // render the previous 4 videos
  stream.attachVideo(participants[0].userId, 3).then((userVideo) => {
    document.querySelector('video-player-container').appendChild(userVideo)
  })

  stream.attachVideo(participants[1].userId, 3).then((userVideo) => {
    document.querySelector('video-player-container').appendChild(userVideo)
  })

  stream.attachVideo(participants[2].userId, 3).then((userVideo) => {
    document.querySelector('video-player-container').appendChild(userVideo)
  })

  stream.attachVideo(participants[3].userId, 3).then((userVideo) => {
    document.querySelector('video-player-container').appendChild(userVideo)
  })
}
Zoom Video SDK for Web example grid
Dynamically render active speaker
If you want to render the active speaker video in a different way, for example, in a larger area in the container, use the video-active-change. This event is useful for re-rendering or re-sizing the video for the person currently speaking because it fires when the active speaker is talking for more than one second, allowing for a smoother user experience than the Audio active-speaker event.

The video-active-change event fires for active speakers who have their video on or off, so you can render the person who is speaking in a larger speaker view layout, whether rendering a video or displaying a video off icon.

client.on('video-active-change', (payload) => {
   console.log('Active speaker, use for any video adjustments', payload) // new active speaker, for example, use for video rendering changes, size changes, depending on your use case.
})
Make sure to check if the active speaker has changed.

More video features
For the full set of video features, see Stream in the Video SDK Reference.

Next steps
Best practices
GitHub
Youtube
Developer Forum
Help
Copyright ©2025 Zoom Communications, Inc. All rights reserved.
Terms · Privacy Policy · API Terms of U


Best practices
Here are some best practices to offer the best user experience for your integration.

Rendering video
Implement pagination or a swipe gesture to render the next set of participant videos in the container. This is useful when you have more users than the amount of videos you can render (25 on desktop browsers, and 9 on mobile browsers). Pagination enables users to toggle through the videos to see them all.
Implement the names that are overlaid over the user video feeds.
Cameras
Provide the option to choose a camera. This allows the end user to switch to their camera or choose their desired camera device. See switch camera for details.

Choose audio and video
Add support for hot plugging and unplugging. Use the device-change event listener to listen for when a camera is plugged in or unplugged. This can be useful to notify the user if their camera runs out of battery, loses connection, or for easily switching to a new device when one is connected or plugged in. See device-change for details.

Show users' camera statuses so everyone can see that a user has their camera off or on.

Show user list and audio video statuses
Permission changes and errors
Handle system and browser permission errors, for example, if the end user has not granted camera access within the browser or webpage, or they have denied access, display the error and a call to action to the end user. You can also show a notification to the other users that this user is having trouble with allowing their camera to be enabled.
If session audio and video stop working due to a permission change, for example, perhaps the user disabled video permission in Chrome, you can use thepermission-change event listener to detect this and message the user to authorize permission again.
Support for Chrome <permission> element
Zoom supports the <permission> element in Chrome to give users contextual control over access permissions. Use it to enable the user to trigger the microphone and camera permission prompt in the browser by clicking it (it appears as a button).

<style>
  permission {
    background-color: lightgray;
    color: black;
    border-radius: 10px;
  }
</style>
<permission type="geolocation"></permission>
This requires the origin trial Trial for Page Embedded Permission Control - Cam/Mic/Geolocation. See the following resources for details.

Rethink web permissions: Seamless user control of powerful capabilities with Chrome's new proposed <permission> element
The <permission> element - Seamless user control of powerful capabilities
User changes
If the SDK is put into the background on a mobile device or if the device sleeps, the video turns off, but audio stays on. You don't need to do anything to turn the video back on when the SDK is made active again. If the user turns off the device or closes the app (such as by swiping up to close it in the App Switcher on iOS), the client side is destroyed. Use leaveOnPageUnload for the best experience when the user leaves the session in this way.
Next steps
HD video
GitHub
Youtube
Developer Forum
Help
Copyright ©2025 Zoom Communications, Inc. All rights reserved.
Terms · Privacy Policy



HD video
Video SDK for web supports sending up to 1080p that native clients can render and rendering up to 1080p video streams. You can render one 1080p video on a webpage at a time. The SDK automatically scales the video resolution depending on device capabilities and network conditions.

For designs like speaker view, where the active speaker video is larger than the other users, we recommend that you render the active speaker's video in 720p or 1080p and other smaller user videos in 180p.
For designs like gallery view, where all user videos are the same size, we recommend that you render the videos in 360p. As a best practice:
Gallery View 3x3, medium sized videos in 360p.
Gallery View 5x5, smaller sized videos in 180p.
For a view where the videos are small, we recommend rendering them as 180p. For example, as small avatars, or when you are rendering screen share content that takes up most of the webpage, while also rendering small user videos alongside the screen share content.
See the blog for more.

Determine HD video support
Use isSupportHDVideo to check if the account is capable of 720p video. If the account or if CPU load and network conditions are not capable, 720p and 1080p video may not be able to be sent.

stream.isSupportHDVideo()
Determine maximum video number
If you want to render as many 720P videos as possible, you can use getMaxRenderableVideos to determine the the maximum number of 720P videos that you can render.

switch(stream.getMaxRenderableVideos()){
    case 1:
        // You can render a 720P video.
        break;
    case 4:
        // You can render a 720P video and three 360P videos.
        break;
    case 9:
        // You can render two 720P videos and seven 180P videos.
        break;
    case 25:
        // You can render two 720P videos and twenty three 90P videos.
        break;
}
You can also use this method to automatically determine the layout.

if(stream.getMaxRenderableVideos()>1) {
  // gallery view layout
} else {
  // active speaker view layout (render the self view and a remote user video like the active speaker)
}
Send 720p video
To capture and send 720p video from the camera, pass the hd:true property in startVideo.

stream.startVideo({ hd: true })
Send 1080p video
To capture and send 1080p video from the camera, pass the fullHd:true property in startVideo.

stream.startVideo({ fullHd: true })
Render 720p or 1080p video
To receive and render 720p video, pass Video_720P to the videoQuality parameter in attachVideo.

stream.attachVideo(userId,VideoQuality.Video_720P, element?: string | VideoPlayer)
To receive and render 1080p video, pass Video_1080P to the videoQuality parameter in attachVideo.

stream.attachVideo(userId,VideoQuality.Video_1080P, element?: string | VideoPlayer)
Verify 720p or 1080p video
To verify the video resolution the Video SDK is receiving, use the video-statistic-data-change event listener. First, call subscribeVideoStatisticData to initialize the event listener. Ensure that the camera is turned on.

stream.subscribeVideoStatisticData();

client.on('video-statistic-data-change', (payload) => {
  console.log(payload.height); // Outputs 360, 720, or 1080
});
From the developer blog
See the following blog post for an example of video resolution.


Video Resolution with the Video SDK

Rehema Armorer
February 9, 2024  ·  2 min read
Next steps
Camera controls
GitHub
Youtube
Developer Forum
Help
Copyright ©2025 Zoom Communications, Inc. All rights reserved.
Terms · Privacy Po


Camera controls
Add controls for Pan, Tilt, Zoom (PTZ) cameras and second cameras.

Pan, Tilt, Zoom (PTZ)
The Video SDK can control local and far end cameras that are compatible with the PTZ standard. You can use these functions to build a remote monitoring solution with camera control that allows the user to pan-tilt-zoom the device.

This is currently only supported on Chromium-based browsers on Windows. To determine whether your browser supports PTZ for a camera, go to the internal about://media-internals page and see the "Pan-Tilt-Zoom" column in the "Video Capture" tab.

Control local camera
To get the capability of the default camera on the device, call getCameraPTZCapability.

stream.getCameraPTZCapability()
If the device has multiple cameras attached, pass in a device ID as the cameraId to getCameraPTZCapability for the specific camera’s capabilities.

let cameras = stream.getCameraList()

let cameraId = cameras[1].deviceId

stream.getCameraPTZCapability(cameraId)
To control the local camera, call controlCamera, and pass in the cmd and range parameters.

stream.controlCamera({
 cmd: CameraControlCmd.Left,
 range: 10,
})
Control far end camera
To get control of a specific user’s far end camera, the user will need to request control from the specific user and approve the request.

//User A on request control of User B's camera
stream.requestFarEndCameraControl(userBId);

// User B on receiving request for camera control 
client.on("far-end-camera-request-control", (payload) => {
 const { userId, displayName } = payload;
 
 // popup a confirm window, approve or decline the request
 stream.approveFarEndCameraControl(userId);
});

// User A on receiving control's request from User B
let isFarEndCameraApproved = false;
let capability = undefined;
client.on("far-end-camera-response-control", (payload) => {
 const { isApproved, userId, displayName } = payload;
 isFarEndCameraApproved = isApproved;
});
To get the capability of the far end camera, pass in the userId to getCameraPTZCapability. The function will return the far end camera capabilities if the user has already approved the request for far end camera control.

stream.getFarEndCameraPTZCapabilitiy(userId)
To control the far end camera, call controlFarEndCamera, and pass in the userId, cmd, and range parameters.

stream.controlFarEndCamera({
 userId,
 cmd: CameraControlCmd.Left,
 range: 10,
})
To give up control of the camera, call giveUpFarEndCameraControl, and pass in the userId parameter.

stream.giveUpFarEndCameraControl(userId)
Share second camera content
You can share content from a second camera, such as an external USB camera (for example, a document camera or ultrasound camera) using the stream.startShareScreen() function. Once the user grants camera permission, get the list of cameras and pass in a deviceId share.

let cameras = stream.getCameraList()

if (stream.isStartShareScreenWithVideoElement()) {
  // if MediaStreamTrackProcessor is supported
  stream.startShareScreen(document.querySelector('#my-second-camera-video'), {
    secondaryCameraId: cameras[1].deviceId
  })
} else {
  // if MediaStreamTrackProcessor is not supported
  stream.startShareScreen(document.querySelector('#my-second-camera-canvas'), {
    secondaryCameraId: cameras[1].deviceId
  })
}
Next steps
Picture-in-picture
GitHub
Youtube
Developer Forum
Help
Copyright ©2025 Zoom Communications, Inc. All rights reserved.
Terms · Privacy 


Picture-in-picture
On Chromium browsers and Safari, you can configure the Video SDK for web to appear as a window on top of other browser content using picture-in-picture (PiP). Since the video-player used is not an HTMLVideoElement, it cannot directly enter PiP mode using the requestPictureInPicture() method. This example uses window.documentPictureInPicture.requestWindow() to create a PiP window, then adds the element to the window. Follow these steps.

Check if PiP is supported. Ensure that the documentPictureInPicture API is available and pictureInPictureEnabled is true.
Request PiP window. Use requestWindow() to create a PiP window.
Move the video element into the PiP window. Transfer the element or its container to the PiP document.
JavaScript example
let pipWindow;
const enterPictureInPicture = async (videoContainer: VideoPlayerContainer) => {
  if (
    window.document.pictureInPictureEnabled &&
    "documentPictureInPicture" in window
  ) {
    try {
      pipWindow = await window.documentPictureInPicture.requestWindow();
      // Insert a stub after the container has been transferred to the PipWindow.
      const placeholder = document.createElement("div");
      placeholder.textContent =
        "The element has been transferred to the PipWindow";
      placeholder.id = "PiP-placeholder";
      if (videoContainer) {
        // Ensure styles are applied
        Array.from(document.styleSheets).forEach((styleSheet) => {
          Array.from(styleSheet.cssRules).forEach((rule) => {
            const style = document.createElement("style");
            style.textContent = rule.cssText;
            pipWindow.document.head.appendChild(style);
          });
        });
        // Move the video container into the PiP window
        videoContainer.parentNode?.insertBefore(placeholder, videoContainer);
        pipWindow.document.body.appendChild(videoContainer);
      }
    } catch (error) {
      console.error("Failed to enter Picture-in-Picture mode:", error);
    }
  } else {
    console.warn("Picture-in-Picture is not supported by your browser.");
  }
};

const leavePictureInPicture = async (videoContainer: VideoPlayerContainer) => {
  const placeholder = document.getElementById("PiP-placeholder");
  try {
    if (placeholder && videoContainer) {
      placeholder.parentNode?.replaceChild(videoContainer, placeholder);
      await pipWindow.close();
      pipWindow = undefined;
    }
  } catch (error) {
    console.error("Failed to leave Picture-in-Picture mode:", error);
  }
};
Usage (React)
Call enterpictureinpicture with the reference to your video container:

const videoContainerRef = useRef<HTMLElement | null>(null);

// Example usage inside a button click handler
<button onClick={() => videoContainerRef.current && enterPictureInPicture(videoContainerRef.current)}>Enter PIP</button>
From the developer blog
See the following blog post and sample for examples.


Developing a picture-in-picture experience with Zoom Video SDK

James Coon
March 24, 2024  ·  3 min read
Document Picture-in-Picture example
Next steps
Advanced
GitHub
Youtube
Developer Forum
Help
Copyright ©2025 Zoom Communications, Inc. All rights reserved.
Terms · Privacy Pol


Advanced features
Learn how to add virtual backgrounds, play video media files, and set rounded corners for video elements.

Add virtual background
You can enable virtual background using WebAssembly video with SharedArrayBuffer (SAB) enabled for better performance or without SAB and the enforceVirtualBackground init option to true. Or using WebRTC video. In either case, use SAB for better performance.

On desktop browsers, to set a virtual background or blurred background, pass in an image URL hosted from your domain, or the string blur, to the startVideo function.

stream.startVideo({ virtualBackground: { imageUrl: './my-background.jpg' } })
Play video media file
You can use a media file to play video in a session. Pass in the video url as an object in the mediaFile property of the startVideo function.

  await mediaStream.startVideo(
    { mediaFile: { url: "https://example.com/video.mp4" } }
  );
Note: If you use the same file for both the video and the audio input, when you stop the video the audio output will also be paused. Be sure that the media file is from the same origin or has the necessary CORS headers for cross-origin access.

Use switchCamera to switch between a media file and a camera device.

await mediaStream.switchCamera({url: "https://example.com/video.mp4"})
To control media file playback, use getVideoMediaPlaybackController to obtain a controller. This allows you to use methods such as play and pause to control playback.

const controller = mediaStream.getVideoMediaPlaybackController();
// pause
controller.pause();
//play
controller.play();
See Play audio media file for instructions on how to use a media file to play audio in a session.

Set rounded corners for video
The video-player tags support CSS styling, for example, use the CSS border-radius property to set rounded corners.

video-player {
  border-radius: 20px;
}
See the mdn web docs for border-radius for details.

Next steps
Audio
GitHub
Youtube
Developer Forum
Help
Copyright ©2025 Zoom Communications, Inc. All rights reserved.
Terms · Privacy Policy · API Terms of U


Core features
Video SDK users can connect using using computer audio (their device's microphone and speaker), described on this page.

See the following core features for audio such as how to start and stop, mute and unmute, detect active speaker, and switch speaker or microphone. Then see the other sections for sound options such as original sound and background noise suppression, and advanced features such as granular audio control for each user, share a second microphone, and play audio media file.

See audio best practices for suggestions on how to create the best user experience. See PSTN for how to enable users to connect to audio using the phone.

Start audio
To start audio and unmute the user's microphone, call the stream.startAudio() function. This prompts the browser to ask the user for permission to turn on their microphone. The Video SDK will automatically use the device's speaker and microphone.

Make sure to tie this function to a user button click or the browser could block access to the microphone.

stream.startAudio()
If the SDK tries and fails to auto play after invoking stream.startAudio() immediately after joining the session, the SDK sends the auto-play-audio-failed event.

Mute and unmute
To mute a user's microphone call the stream.muteAudio() function.

stream.muteAudio()
To unmute a user's microphone, call the stream.unmuteAudio() function.

stream.unmuteAudio()
By default, the stream.startAudio() function also unmutes the user's microphone.

Host can ask user to unmute
The host and users have permission to unmute only their own microphone. However, the host can ask a user to unmute their microphone by passing a userId into the stream.unmuteAudio() function.

stream.unmuteAudio(userId)
You can use the host-ask-unmute-audio event to handle the ask respectively.

client.on('host-ask-unmute-audio', (payload) => {
   console.log(payload)
   console.log('Host asked me to unmute')
})
Stop audio
To disconnect from the session audio (and disable sound), call the stream.stopAudio() function. You would typically use this if the user no longer wanted to share or hear audio.

stream.stopAudio()
Detect active speaker
The active-speaker event fires quickly for each active microphone. So it's useful for animating the microphone icon or putting a border around the active speaker so users in the session can visualize who is speaking.

client.on('active-speaker', (payload) => {
   console.log('Active speaker, use for CSS visuals', payload) // new active speaker, for example, use for microphone visuals, css video border, etc.
})
If you would like to render the active speaker video in a different way, for example, in a larger area on the canvas, use video-active-change as it fires when there's an active speaker talking for more than one second. See Video: Dynamically render active speaker for details.

Switch speaker
To switch the speaker output, get the list of speakers, and then pass in a deviceId to the stream.switchSpeaker() function.

let speakers = stream.getSpeakerList()

stream.switchSpeaker(speakers[1].deviceId)
Switch microphone
To switch the microphone input, get the list of microphones, and then pass in a deviceId to the stream.switchMicrophone() function.

let microphones = stream.getMicList()

stream.switchMicrophone(microphones[1].deviceId)
More audio features
For the full set of audio features, see Stream in the Video SDK Reference.

Next steps
Best practices
GitHub
Youtube
Developer Forum
Help
Copyright ©2025 Zoom Communications, Inc. All rights reserved.
Terms · Privacy Policy


Best practices
Here are some best practices to offer the best user experience for your integration.

Enable audio
Since browsers prevent audio from playing without user action, add an easy to identify “enable audio” button that your users can click, which calls the Video SDK startAudio function. Be sure to tie this to a real user action, like a button click, so audio initiates successfully within the browser.

Enable audio button
Show status
Animate the microphone when users speak. This helps users visualize that their mic is capturing their voice successfully.

Microphone icon
Show users' microphone statuses so everyone can see that a user is muted, unmuted, or that they have not “enabled audio”.

Show user list and audio video statuses
Highlight the active speaker. If you have multiple users in the session, use the active speaker event to spotlight them in your UI, or border their video so everyone can visualize who is speaking.

Audio device options and status
Provide the option to choose a microphone and speaker (if supported in the browser, see caniuse.com for the AudioContext API: setSinkId). This allows the end user to switch to their headphones or choose their desired microphone device.

Choose audio and video
Add support for hot plugging and unplugging. Use the device-change event listener to listen for when a microphone is plugged in or unplugged. This can be useful to notify the user if their headphones run out of battery, loose connection, or for easily switching to a new device when one is connected or plugged in. See device-change in event handling for details.

Use the current-audio-change event to display a message to ask the user to reconnect audio if they left audio for any reason, such as to take a phone call or play music. If they use another app for audio, it disconnects the SDK from audio and they need to reconnect. The user may not know this unless you tell them. See current-audio-change in event handling for details.

Permission changes and errors
Handle system and browser permission errors, for example, if the end user has not granted camera access within the browser or webpage, or they have denied access, display the error and a call to action to the end user. You can also show a notification to the other users that this user is having trouble with allowing their camera to be enabled.
If session audio and video stop working due to a permission change, for example, perhaps the user disabled audio permission in Chrome, you can use thepermission-change event to detect this and message the user to authorize permission again.
Support for Chrome <permission> element
Zoom supports the <permission> element in Chrome to give users contextual control over access permissions. Use it to enable the user to trigger the microphone and camera permission prompt in the browser by clicking it (it appears as a button).

<style>
  permission {
    background-color: lightgray;
    color: black;
    border-radius: 10px;
  }
</style>
<permission type="geolocation"></permission>
This requires the origin trial Trial for Page Embedded Permission Control - Cam/Mic/Geolocation. See the following resources for details.

Rethink web permissions: Seamless user control of powerful capabilities with Chrome's new proposed <permission> element
The <permission> element - Seamless user control of powerful capabilities
Next steps
Sound options
GitHub
Youtube
Developer Forum
Help
Copyright ©2025 Zoom Communications, Inc. All rights reserved.
Terms · Privacy Policy · API T

Sound options
By default, Zoom uses noise suppression and echo cancellation to improve the quality of the audio received by your microphone, but these audio filters can interfere with situations that require capturing the full range of audio. See Configuring professional audio settings for Zoom Meetings for details.

Video SDK uses the same technology to improve audio quality, but also supports the ability to turn off these filters to capture the original sound of the microphone, for example, to support the use of a high-quality microphone with built-in audio filters or to capture the full audio range without noise suppression. Capturing the microphone's original sound disables the background noise suppression feature.

Video SDK for web supports the following sound options.

Capturing original sound, including high fidelity and stereo audio
Background noise suppression
Original sound
You can set original sound for hifi for high fidelity audio or stereo for stereo audio when connecting to session audio or after connecting. These options default to false. You can enable them together or separately.

When connecting
Enable original sound when connecting to session audio using originalSound.

stream.startAudio({ originalSound: true})
Enable both the hifi and stereo options when connecting to session audio.

stream.startAudio({ originalSound: {
	stereo: true,
	hifi: true
}})
After connecting
Enable or disable these options after connecting to session audio.

To enable, set enableOriginalSound to true.

stream.enableOriginalSound(true)
Enable both hifi and stereo options.

stream.enableOriginalSound({
	hifi: true,
	stereo: true
})
To disable, set enableOriginalSound to false.

stream.enableOriginalSound(false)
Disable both hifi and stereo options.

stream.enableOriginalSound({
	hifi: false,
	stereo: false
})
Background noise suppression
Enable advanced AI background noise suppression for all desktop browsers, which suppresses background noise in your environment like dogs barking, lawn mowers, clapping, fans, pen tapping, and other unwelcome distractions. This requires SharedArrayBuffer for WebAssembly audio, but not for WebRTC audio.

You can enable it when connecting to session audio using backgroundNoiseSuppression.

stream.startAudio({ backgroundNoiseSuppression: true })
Or you can enable or disable it after connecting to session audio.

To enable, set enableBackgroundNoiseSuppression to true.

stream.enableBackgroundNoiseSuppression(true)
To disable, set enableBackgroundNoiseSuppression to false.

stream.enableBackgroundNoiseSuppression(false)
Next steps
Advanced features
GitHub
Youtube
Developer Forum
Help
Copyright ©2025 Zoom Communications, Inc. All rights reserved.
Terms · Privacy Polic


Advanced features
Learn how to control audio for each user with granular audio control, share a second microphone, and play an audio media file.

Granular audio control
In a single session, you can control the audio that each user hears with the muteUserAudioLocally(userId) function. This does not mute a user's microphone. Instead, it stops the SDK from playing a certain user's audio to the user this function is called for. For example, you can use this function to build a backstage experience. Or in a fitness class so that each user can hear the instructor, but not the other users taking the class.

In a similar manner, you can control the volume level you are hearing from other users with the adjustUserAudioVolumeLocally(userId, volume) function.

Share second microphone audio
You can share audio from a second device, such as a stethoscope using the startSecondaryAudio function. This feature is available using the following platforms and browsers:

Chrome, Edge, and Firefox on Windows
Android browsers with audio compatible mode set to true
Safari and macOS not yet supported.

Once the user grants audio permission, get the list of microphones with getMicList and pass a deviceId into stream.startSecondaryAudio.

let microphones = stream.getMicList()

stream.startSecondaryAudio(microphones[1].deviceId)
Use stream.stopSecondaryAudio to stop capturing audio from the second microphone.

Play audio media file
You can use a media file to play audio in a session. Pass in the audio url as an object in the mediaFile property of the startAudio function.

  await mediaStream.startAudio(
    { mediaFile: { url: "https://example.com/audio.mp3" } }
  );
Note: If you want to use a video file (mp4) as both the video and the audio input, make sure the URL is the same for both the startVideo and startAudio functions. Be sure that the media file is from the same origin or has the necessary CORS headers for cross-origin access.

Use switchMicrophone to switch between a media file and a microphone device.

await mediaStream.switchMicrophone({url: "https://example.com/audio.mp3"})
To control media file playback, use getAudioMediaPlaybackController to obtain a controller. This allows you to use methods such as play and pause to control playback. You can also set the playback property to control whether the media file's sound is played locally.

const controller = mediaStream.getAudioMediaPlaybackController();
// pause
controller.pause();
//play
controller.play();
// playback the sound
controller.playback = true;
See Play video media file for instructions on how to use a media file to play video in a session.

Next steps
Screen sharing
GitHub
Youtube
Developer Forum
Help
Copyright ©2025 Zoom Communications, Inc. All rights reserved.
Terms · Privacy Policy 