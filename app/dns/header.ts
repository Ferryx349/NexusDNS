import { Buffer } from "buffer";

export enum OpCode {
	STANDARD_QUERY = 0,
}

export enum ResponseCode {
	NO_ERROR = 0,
	FORMAT_ERROR = 1,
	NX_DOMAIN = 3,
}

export interface TDNSHeader {
	id: number;
	qr: number;
	opcode: OpCode;
	aa: number;
	tc: number;
	rd: number;
	ra: number;
	z: number;
	rcode: ResponseCode;
	qdcount: number;
	ancount: number;
	nscount: number;
	arcount: number;
}

export class DNSHeader {
	static read(buffer: Buffer): TDNSHeader {
		const flags = buffer.readUInt16BE(2);
		return {
			id: buffer.readUInt16BE(0),
			qr: (flags >> 15) & 1,
			opcode: (flags >> 11) & 0xf,
			aa: (flags >> 10) & 1,
			tc: (flags >> 9) & 1,
			rd: (flags >> 8) & 1,
			ra: (flags >> 7) & 1,
			z: (flags >> 4) & 7,
			rcode: flags & 0xf,
			qdcount: buffer.readUInt16BE(4),
			ancount: buffer.readUInt16BE(6),
			nscount: buffer.readUInt16BE(8),
			arcount: buffer.readUInt16BE(10),
		};
	}

	static write(values: TDNSHeader): Buffer {
		const header = Buffer.alloc(12);
		const flags =
			(values.qr << 15) |
			(values.opcode << 11) |
			(values.aa << 10) |
			(values.tc << 9) |
			(values.rd << 8) |
			(values.ra << 7) |
			(values.z << 4) |
			values.rcode;

		header.writeUInt16BE(values.id, 0);
		header.writeUInt16BE(flags, 2);
		header.writeUInt16BE(values.qdcount, 4);
		header.writeUInt16BE(values.ancount, 6);
		header.writeUInt16BE(values.nscount, 8);
		header.writeUInt16BE(values.arcount, 10);

		return header;
	}
}

export default DNSHeader;
