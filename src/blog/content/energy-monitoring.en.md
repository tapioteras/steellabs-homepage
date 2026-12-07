---
slug: old-mac-home-energy-monitoring
title: Home automation on an old work laptop
description: My old Intel Mac had sat idle at the back of a cupboard for years, ever since I moved to an Apple Silicon Mac. I had often thought the machine still had plenty of life in it, but in the middle of busy family years there was never enough time or motivation for a home automation project. Here is how I finally got it done with AI, in practice with just a few hours of effort.
summary: An old work laptop from the cupboard became a home server: electricity monitoring, the root cause of internet outages and LED lights in Home Assistant – built with AI in a few hours.
---

::goals What was I after?
1. **Make electricity use visible.** I wanted a better picture of the house's electricity use, so I could plan things like an energy renovation.
2. **Facts about internet outages.** The fiber connection didn't seem to work properly; it kept dropping. I wanted facts about the root cause to back up the conversation.

## Putting the old laptop to use {#start}

This is where I started:

- **Hardware:** an old Intel Mac on which I installed Linux Mint as an experiment. I first tried to use it as an ordinary Linux laptop, but power management, the Touch Bar drivers and keyboard shortcuts brought back the same familiar Linux tinkering as in years past. I wasn't willing to spend more time on that, so I plugged the laptop into the charger and set the power options so that I can reach it over SSH from the home network.
- **Metering:** a HomeWizard P1 meter, ordered for a few tens of euros from HomeWizard's own web shop. I asked the electricity distribution company to open the meter's HAN port, its data port. A few days later they replied that the port was open, and I could plug the P1 straight into it with an RJ12 connector. At first I used the P1 only through HomeWizard's own app and cloud, where the readings are stored. I then added a Plus membership so I get consumption broken down for each of the three phases.

At this point I hadn't used AI at all; I mainly wanted to set up the basics for collecting data on my own server. The actual prompting started from here.

::shot blogi-lappari.webp 1200x1050 Figure 1. My server: an old work laptop, lid closed, on a stand and on the charger. Stickers and logos are blurred.

## Workflow: tmux and Claude {#workflow}

I built everything on the Linux command line. I opened an SSH connection to the Mac from my main computer, or even from my phone, and opened several windows in tmux. Each window had its own Claude session and its own task:

- in the first, Claude installed Home Assistant in a Docker container,
- in the second, we tuned the Mac's power settings for server use,
- in the third, Claude installed Grafana in its own container, and I asked it to create initial dashboards for my needs.

I gave the server a fixed IP address on the home network and enabled VPN on my Ubiquiti UniFi router, so I can reach the server from outside the house too.

::quote I was the architect and product owner; Claude was the implementer.

## Architecture {#architecture}

In broad strokes, this is what the setup looks like today:

::diagram Figure 2. Meter data flows from the HAN port through the P1 meter to the collector and Home Assistant, is stored in InfluxDB and shown in Grafana. Remote access always goes through the VPN.

- **HomeWizard P1** reads the meter and shares the readings on the home network through its own local API. No cloud service is needed.
- **The collector** is a small Python service. It fetches meter readings every 10 seconds, plus open data: weather observations and the spot electricity price.
- **Home Assistant** handles integrations and automations, such as notifications to my phone.
- **The network watchdog** measures connection drops and works out where they come from.
- **InfluxDB** is a database built for time series. All data ends up there.
- **Grafana** shows the data as clear dashboards, and I manage them over MCP from Claude running on the server.

All services run in Docker containers, so they can be moved to another machine with a few commands if a laptop server turns out to be a bad idea over time.

At this stage, HomeWizard data was partly in the server's database and partly in HomeWizard's cloud. I downloaded the data from the cloud as a CSV file and asked Claude to import it into the server's database. Later the server was offline for a couple of days and didn't collect consumption data. Again I fetched the missing data from the cloud and asked Claude to run a second import.

## A laptop as a server: threat or opportunity? {#battery}

Based on first impressions, a laptop makes a surprisingly good home server for my use. It's quiet, uses little power, and its battery doubles as a UPS. Server use does have a few pitfalls, which Claude solved for me:

- **Lid closed, machine on.** The machine must not go to sleep when the lid is closed.
- **Power saving.** Unneeded parts, such as the discrete graphics card, are kept in power-saving mode.
- **Battery care.** A battery kept constantly full ages quickly and can even swell. So Claude installed the `applesmc-next` module, a kernel module built with DKMS that lets you set a charge limit on the Mac's SMC chip. Now the battery stays at around 60 percent, and a systemd service restores the limit every time the machine boots. Next I plan to ask Claude to build battery health monitoring, so I can keep track of its condition.

::quote A retired work laptop that sat in a cupboard is now doing more useful work than it has in ages.

## Data and dashboards {#data}

I currently have a fixed-price electricity contract. I added fields to the Grafana dashboard where I can enter my contract prices and compare them with the spot price. Here are some of the things I came up with to visualise in my energy dashboard:

- how consumption varies with the spot price and the outdoor temperature,
- which loads repeat: heating appliances leave a clear fingerprint in the per-phase data,
- phase currents: Home Assistant sends a push notification to my phone if the main fuses are under strain (I'm still testing whether it gets through when I'm away from home),
- my own annotations in the charts: for example, the effect of insulating the crawl space shows up directly in the curves.

::shot grafana-teho.webp 1180x700 Figure 3. Power per phase and outdoor temperature (dashed line) over three days. Values, axes and legends are blurred on purpose.

::shot grafana-kertynyt.webp 1350x650 Figure 4. Cumulative electricity bill with a spot-price contract (blue) and a fixed-price contract (orange) over one month. The yellow vertical band is my own annotation in the time series: that's when I insulated the house's crawl space for the winter. I wanted the annotation on every chart so I can see the effect of the insulation on electricity use across panels. Values and dates are blurred.

The best part is that a new view takes a single request. I write "add a panel that shows…", and a moment later it's done.

## A supermarket LED strip in Home Assistant {#led | LED strip and Tuya}

Appetite grows with eating, and I wanted to try one more thing: connect an LED strip bought from a supermarket to the server over Bluetooth, so I can control it through Home Assistant. Originally the strip was controlled with the manufacturer's own app. The strip sits next to the server, so the machine's own Bluetooth range was plenty.

::shot blogi-led.webp 900x1125 Figure 5. The supermarket LED strip, now controlled from Home Assistant.

The idea was simple, but the execution took more trial and error than any other part of the project. It turned out the strip uses the Tuya platform, and Tuya's Bluetooth devices encrypt their traffic. Home Assistant's Tuya BLE add-on controls the strip locally, but it needs the device's encryption key, which is fetched once from Tuya's cloud. These were the obstacles along the way:

- **Docker and Bluetooth.** Home Assistant running in a container couldn't reach the machine's Bluetooth at first. The cause was Docker's default AppArmor profile, which blocked access to the Bluetooth service. The container also needed permission to manage network interfaces.
- **Tuya developer account.** Fetching the key requires your own cloud project in Tuya's IoT developer portal, the right data centre (Central Europe) and a few API services enabled. The first attempt failed with error 1114: the project was missing API permissions.
- **The wrong app.** Next came error 2401, "wrong username or password", even though the credentials were right. The cause finally turned out to be that Nedis's SmartLife app is a white-label version of Tuya's, and its account doesn't work with Tuya's developer portal. The authorisation QR code also expired when scanned with the wrong app.
- **Back to the cloud.** The fix was to install Tuya's own Smart Life app, pair the strip with it again and link the app account to the developer project. After that, Home Assistant found the strip and fetched the key.

The good news is that the cloud is needed only once. The key is stored in Home Assistant, and from then on the strip is controlled entirely locally. The developer portal's trial is free, and its expiry doesn't affect control.

Now the strip turns on automatically at sunset with the chosen colour and brightness, and turns off in the evening if I want it to. Grafana shows sunsets and sunrises on the same timeline as the strip's state, and the log shows when the light came on by schedule and when it was controlled by hand.

::shot grafana-led-ohjaus.webp 1400x315 Figure 6. The LED strip control view in Grafana: control, schedule and connection repair. Times and location details are blurred.

::shot grafana-led.webp 1600x600 Figure 7. When the LED strip was on (orange areas) and the sun's elevation over a week. Values are blurred.

One problem remained: the strip occasionally dropped offline. After some digging, the root cause turned up in a surprising place. A desktop Bluetooth app was flooding the system bus so badly that the machine's Bluetooth service crashed, leaving the connection to the strip stuck. Restarting Home Assistant alone didn't help; the stuck connection had to be dropped first. Now an automation does both, and the strip is back online in about 20 seconds. The connection can also be repaired with the press of a button right in Grafana.

## Chasing outages {#network}

The fiber connection had been dropping for a long time: video calls stuttered, and games had lag spikes of a few seconds. I asked Claude to build the network watchdog and a Grafana view that visualises connection drops. The watchdog collects data about outages on the server and tells me whether the fault is in the home network or the internet connection.

Once enough data had accumulated, the picture was clear: the drops came from the connection, not from my own Wi-Fi. I exported the outages to a CSV file and sent it to the fiber operator. Instead of a vague "the internet drops sometimes", the operator got exact times and durations. They found the fault, and a date has now been agreed for replacing the media converter.

::shot grafana-katkot.webp 1600x600 Figure 8. Connection drops per hour over two weeks. A view like this made the problem undeniable. Values are blurred.

::quote The outage data my server collected saved time and money – probably for the operator too.

## Security {#security}

A home server that knows your electricity use to the minute also says a lot about daily life. So I settled on a few principles right at the start:

- no ports are open to the internet; remote access goes only through the VPN,
- the database is reachable only from the server itself, not even from the home network,
- credentials and keys live in their own file, not in the code,
- integrations have only the permissions they need: for example, network data is read with a read-only account.

The same goes for this post. I described the architecture in broad strokes on purpose and don't share addresses, network names or details of my home.

## Lessons {#lessons}

- **With AI, experience is worth more than ever.** I was the architect and product owner; Claude was the implementer. Years of experience in different roles in software are still an asset: I know what to ask for, and I notice when the result isn't good enough. I know which technical pieces I want to build, and I can break the work into sensible chunks for the AI.
- **Small pieces in parallel.** When tasks are clearly scoped and each has its own tmux window, work goes better than with one giant request. I also start a new conversation readily, so the context doesn't balloon.
- **Data changes the conversation.** A CSV file with timestamps achieved what complaining in a phone queue never could.
- **Focus stays on the problem.** The AI finds the tools to get things done, so I could concentrate on solving the actual problem. I didn't get stuck for long stretches on details that didn't matter for the solution.
- **An old machine will do.** A computer that sat in a cupboard is now doing more useful work than it has in ages.

This was a spare-time hobby project that, after years of putting it off, I finally got done with AI in a matter of hours. It also opened up a new world for me: home automation and processing my own data locally. My lessons in AI-assisted development, though, come from work, where my team and I keep smoothing developers' daily work with automations like these.
