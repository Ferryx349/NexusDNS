# Personal DNS Server

A minimal **TCP authoritative DNS server** written in TypeScript from scratch. It listens for DNS queries over TCP, parses the raw wire-format packets (header, question, answer sections), looks up hostnames in a static in-memory zone, and returns A records or `NXDOMAIN` — no DNS libraries, just Node.js buffers and the `net` module. The goal is to understand how DNS actually works at the protocol level: how domain names are encoded as length-prefixed labels, how response flags like `QR`, `AA`, and `RCODE` are set, and how TCP framing adds a 2-byte length prefix before each message per RFC 1035.

## Quick start

```bash
npm install
npm start
```

```bash
dig @127.0.0.1 -p 2053 +tcp lab.local A +short
# 192.168.1.10

dig @127.0.0.1 -p 2053 +tcp unknown.lab.local A
# status: NXDOMAIN
```

## Project structure

```
app/
  main.ts           TCP server + message framing
  dns/
    header.ts       12-byte DNS header read/write
    question.ts     QNAME / QTYPE / QCLASS parsing
    answer.ts       A record encoding
    zone.ts         In-memory authoritative zone
```

Edit `app/dns/zone.ts` to add hostnames. Optional env: `HOST=0.0.0.0 PORT=5353 npm start`.
