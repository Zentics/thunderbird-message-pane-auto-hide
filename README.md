# Thunderbird Message Pane Auto-Hide

[Deutsch](README.de.md)

Thunderbird Message Pane Auto-Hide collapses the built-in message pane whenever no message is selected, giving the message list more room. A single click on a message opens the pane and displays that message in the same tab. The pane follows the current selection when you switch folders or mail tabs, including selections restored by Thunderbird. When multiple messages are selected, Thunderbird shows its built-in summary.

## Installation

1. Download `thunderbird-message-pane-auto-hide.xpi` from the GitHub release tagged `v1.0.0`.
2. In Thunderbird, open **Menu → Add-ons and Themes → Extensions**.
3. Open the gear menu, choose **Install Add-on From File…**, select the XPI, and confirm the installation.

The add-on requires Thunderbird 161.0 or later. Testing was performed on version 161.0 for 64-bit Linux.

## Source and build

The Manifest V3 extension consists of [manifest.json](src/manifest.json) and [background.js](src/background.js). The `messagesRead` permission lets the extension query and observe message selection. The `accountsRead` permission lets it detect folder changes even when Thunderbird sends no selection event. The extension checks whether the selection is empty. It does not read message bodies, store data, or send data over the network.

Run this command from the repository root to build the installable XPI with Python 3.

```sh
python3 -m zipfile -c thunderbird-message-pane-auto-hide.xpi src/manifest.json src/background.js LICENSE
```

[Thunderbird mailTabs API documentation](https://webextension-api.thunderbird.net/en/mv3/mailTabs.html)

## Test results

The packaged XPI was loaded in Thunderbird 161.0 on Linux x86-64. Automated tests ran in headless mode with a disposable profile containing two local messages and an empty folder.

| Scenario | Observed behavior |
| --- | --- |
| Startup in a folder with no selection and the pane previously saved as open | The pane collapsed. |
| First simulated single click with the pane collapsed | The selection event fired. `mailTabs.update` opened the pane, and the selected message body appeared in the same tab. |
| Ctrl-click on the only selected message | The selection cleared and the pane collapsed. |
| Switch to an empty folder and back | The pane collapsed in the empty folder and reopened when Thunderbird restored the previous selection. |
| Open a second mail tab, then return to the first | The second tab started with the pane collapsed. The first tab still displayed its selected message. |
| Rapid selection changes ending with an empty selection | The pane ended collapsed. |

The tests loaded the XPI directly from the test profile’s extensions directory. Installation through the gear menu and rendering in a visible desktop session were not manually verified.

## License

Licensed under the [MIT License](LICENSE).
