import { DNSType } from "./question";

// Authoritative zone — edit this map to add your own lab hostnames
const ZONE: Record<string, Partial<Record<DNSType, string>>> = {
	"lab.local": { [DNSType.A]: "192.168.1.10" },
	"router.lab.local": { [DNSType.A]: "192.168.1.1" },
	"api.lab.local": { [DNSType.A]: "10.0.0.5" },
};

export function zoneHas(name: string): boolean {
	return name.toLowerCase() in ZONE;
}

export function lookup(name: string, type: DNSType): string | null {
	const record = ZONE[name.toLowerCase()];
	if (!record) return null;
	return record[type] ?? null;
}
