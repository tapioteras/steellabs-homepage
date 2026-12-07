---
slug: old-mac-home-energy-monitoring
title: An old Mac from the back of the closet: home energy and network monitoring with AI
description: How a forgotten Intel Mac became a home server that tracks electricity use and internet outages – built entirely by prompting Claude.
---

> It all started with an old Intel Mac I found at the back of a closet. Not long after, it was running Linux Mint, reading my electricity meter every ten seconds, and had collected such solid data on internet outages that my fiber provider is swapping in a new media converter. And I didn't write a single line of code myself.

Not because I can't. I've been coding since middle school and have built software for a living for more than fifteen years, including leading development teams. These days I'm deep into AI-assisted development, and for me the point is this: combining long experience in coding and team leadership with AI. Experience tells you what to build and how; AI handles the implementation. This project is a good example.

## From the closet {#start}

Tracking my own electricity use has been on my wish list for years. Where do the kilowatts actually go? How does consumption line up against the spot price? What happens when it's freezing outside? But in the middle of the busiest years of life, a project like that always stayed on the "some day" list.

The AI era changed the equation. When you can delegate the implementation, a hobby project fits in between everything else, as long as you have a clear idea of what you want. When the old Mac turned up, the window was open.

The starting point was simple:

- **Hardware:** an old Intel Mac, now running Linux Mint. Light, stable and surprisingly snappy on old hardware.
- **Metering:** a HomeWizard P1 meter plugged into the electricity meter's HAN port. The port has to be enabled by the grid operator first, but that was easy.
- **The builder:** Claude. I described what I wanted; Claude designed, installed, configured and fixed.

## Workflow: tmux and Claude {#workflow}

Everything was built on the Linux command line. From my main computer I opened an SSH session to the Mac over the home network and split tmux into several windows, each running its own Claude session with its own job:

- one set up Home Assistant in a Docker container and configured it,
- another tuned the Mac's power settings for server use,
- a third brought up Grafana in its own container and built the dashboards.

It felt a lot like leading a small team: give everyone a clear task, check in now and then, make the calls. tmux keeps the sessions alive even if the connection drops, so work picks up right where it left off.

Later Claude moved onto the server for good. The UniFi network's Teleport VPN gets me safely into the home network from anywhere, and an SSH client on my phone means I can prompt from anywhere. An idea at the bus stop goes straight into the right tmux window.

## Architecture {#architecture}

Here's the big picture:

::diagram Figure 1. Meter data flows from the HAN port through the P1 meter to the collector and Home Assistant, into InfluxDB and finally Grafana. Remote access always goes through the VPN.

- **HomeWizard P1** reads the meter's telegrams and serves them over a local API. No cloud needed.
- **The collector** is a small Python service that polls the meter every 10 seconds and adds open data alongside: weather observations and the electricity spot price.
- **Home Assistant** handles integrations and automations, like notifications to my phone.
- **Net watch** measures connection drops and tries to work out their root cause.
- **InfluxDB** is a database optimized for time series, and everything flows into it.
- **Grafana** turns the data into views you actually want to look at.

Every service runs in Docker, so the whole thing can be set up, upgraded or moved to another machine with a handful of commands.

## A laptop as a server {#battery}

A laptop makes a surprisingly good home server: quiet, frugal, and it comes with a built-in UPS called a battery. Server duty does have a few pitfalls, which Claude sorted out for me:

- **Lid closed, machine on.** Sleep and closing the lid must not stop the server.
- **Power saving.** Unneeded parts, like the discrete GPU, are put into power-saving mode.
- **Battery care.** A battery kept at 100% ages fast and can even swell. The fix was `applesmc-next`, a kernel module built through DKMS that lets you set a charge limit on the Mac's SMC chip. The battery now sits at around 60%, and a systemd service restores the limit on every boot.

As a bonus, short power cuts don't take the server down: the battery carries it through.

## Data and dashboards {#data}

With per-phase data every ten seconds you start seeing things a monthly bill never shows:

- consumption against the spot price and the outdoor temperature,
- recurring loads: heating appliances leave a clear fingerprint in the phase data,
- phase currents, with phone alerts if the main fuses are getting stressed,
- my own notes on the graphs, so the effect of, say, sealing work shows right in the curve.

::shot grafana-teho.webp 1180x700 Figure 2. Power per phase and outdoor temperature (dashed) over three days. Values, axes and legends are blurred on purpose.

::shot grafana-hinta.webp 1060x600 Figure 3. Spot price versus a fixed price (orange dashed line) over a week. Values blurred.

Best of all, a new view is one prompt away: "add a panel that shows…" and a moment later it's there.

## A supermarket LED strip in Home Assistant {#led | LED strip and Tuya}

Once the foundation worked, I wanted to try something small and concrete: an LED strip from the supermarket. It was controlled over Bluetooth with the manufacturer's app, and I wanted it in Home Assistant instead. The strip sits right next to the server, so the machine's own Bluetooth was enough.

Simple idea, but it took more trial and error than any other part of the project. The strip runs on the Tuya platform, and Tuya's Bluetooth devices encrypt their traffic. Home Assistant's Tuya BLE add-on controls the strip locally, but it needs the device's encryption key, which has to be fetched once from Tuya's cloud. These were the obstacles along the way:

- **Docker and Bluetooth.** Home Assistant in its container couldn't reach the machine's Bluetooth at first. Docker's default AppArmor profile blocked the connection to the Bluetooth service, and the container also needed rights to manage network interfaces.
- **A Tuya developer account.** Fetching the key requires a cloud project in Tuya's IoT developer portal, the right data center (Central Europe) and a few API services enabled. The first attempt failed with error 1114: the project was missing API permissions.
- **The wrong app.** Next came error 2401, "wrong username or password", even though the credentials were right. It turned out the Nedis SmartLife app is a white-label version of Tuya, and its account doesn't work with Tuya's developer portal. The authorization QR code also expired when scanned with the wrong app.
- **Re-pairing to the cloud.** The fix was to install Tuya's own Smart Life app, pair the strip again, and link that app account to the developer project. After that, Home Assistant found the strip and fetched the key.

The good news: the cloud is only needed once. The key is stored in Home Assistant, and from then on the strip is controlled fully locally. The developer portal trial is free, and its expiry doesn't affect control.

Now the strip turns on automatically at sunset with a chosen color and brightness and turns off in the evening. Grafana shows sunsets, sunrises and the strip's states on one timeline, and a log shows when the light was switched by schedule and when by hand.

::shot grafana-led.webp 1600x600 Figure 4. When the LED strip was on (orange areas) and the sun's elevation over a week. Values blurred.

One problem remained: the strip occasionally dropped offline. The root cause was in a surprising place. The desktop Bluetooth applet overloaded the system bus until the machine's Bluetooth service crashed, leaving the connection to the strip stuck. Restarting Home Assistant alone didn't help; the stuck link had to be cut first. Now an automation does both, and the strip is back in about 20 seconds.

There was a slip-up along the way too. Claude wrote a cleanup script to remove leftovers from a failed setup attempt, but it also removed eight other devices from Home Assistant's device registry. They were restored from a backup in a few minutes. An old lesson that still holds: AI makes mistakes just like people do, so keep your backups in shape.

## Chasing outages {#network}

There was a side plot too: video calls kept stuttering and games had the occasional lag spike. Since the server was already running, I prompted a service into Grafana that measures connection drops and tells apart problems in the home network from problems with the internet connection.

Once enough data had piled up, the pattern was clear: the drops were on the uplink, not in my own Wi-Fi. I exported a CSV of the outages and sent it to my fiber provider. Instead of a vague "the internet drops sometimes", they had timestamps and durations. They identified the fault, and a media converter swap is booked.

::shot grafana-katkot.webp 1600x600 Figure 5. Connection drops per hour over two weeks: the kind of view that made the problem undeniable. Values blurred.

Data beat gut feeling. A follow-up will show whether the curve cleans up after the swap.

## Security {#security}

A home server that knows your electricity use minute by minute also knows a lot about your daily life. So a few principles were clear from day one:

- no ports are opened to the internet; remote access goes through the VPN only,
- the database only answers the server itself, not even the home network,
- credentials and keys live in their own file, never in code,
- integrations get only the rights they need (e.g. network data is read with a read-only account).

The same goes for this post: the architecture is deliberately high level, with no addresses, network names or details about the home.

## Lessons {#lessons}

- **Experience matters more with AI, not less.** I was the architect and product owner, Claude the implementer. Years of coding and leading teams help the most here: I know what to ask for, and I can tell when the result isn't good enough.
- **Small pieces, in parallel.** Well-scoped tasks in their own tmux windows beat one giant prompt.
- **Data changes the conversation.** A timestamped CSV achieved what complaining in a phone queue never could.
- **Old hardware still works.** The machine that sat in a closet is now doing more useful work than ever.

This is purely a spare-time hobby project, but the approach is the same one I bring to clients: a clear goal, small steps, visible results fast, and AI doing the heavy lifting. If that sounds useful for your organization, get in touch.
