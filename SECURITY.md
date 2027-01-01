# Security Policy

BlockCraft is a client-side browser game. It does not provide accounts, a
central game server, or a hosted multiplayer service. The game stores world
data in the browser's local storage and loads Three.js from a third-party CDN.

## Supported versions

Please report security issues against the latest version on the default
branch. Older snapshots and downloaded copies may not receive fixes.

## Reporting a vulnerability

Please report suspected vulnerabilities privately through
[GitHub Private Vulnerability Reporting](https://github.com/mwbreur/blockcraft/security/advisories/new).

Do not publish exploit details in a public issue or discussion before a fix
is available. If private reporting is unavailable, open an issue containing
only a request for a private reporting channel; do not include technical
details.

Please include the affected commit or version, browser and operating system,
steps to reproduce, expected and actual behaviour, and the potential impact.
Remove personal information, local file paths, and unrelated browsing data
from screenshots and logs.

## Scope and safe testing

- Test only your own local copy and browser profile.
- Do not probe or attack third-party CDN infrastructure or other players'
  devices and networks.
- Do not submit real personal data or malicious content to public issues.
- Treat browser local-storage saves as user data; do not publish another
  person's save contents without permission.

## Response

This is a hobby project maintained on a best-effort basis. There is no
bug-bounty programme or guaranteed response time. I will acknowledge valid
reports when practical and coordinate disclosure after a fix or mitigation
is available.
