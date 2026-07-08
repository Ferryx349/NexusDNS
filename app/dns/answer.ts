import { Buffer } from "buffer";
import { DNSClass, DNSType, encodeName } from "./question";

export interface IDNSAnswer {
	name: string;
	type: DNSType;
	classCode: DNSClass;
	ttl: number;
	data: Buffer;
}

function ipToBytes(ip: string): Buffer {
	return Buffer.from(ip.split(".").map(Number));
}

export class DNSAnswer {
	static aRecord(name: string, ip: string, ttl = 300): IDNSAnswer {
		return {
			name,
			type: DNSType.A,
			classCode: DNSClass.IN,
			ttl,
			data: ipToBytes(ip),
		};
	}

	static write(answers: IDNSAnswer[]): Buffer {
		return Buffer.concat(
			answers.map((answer) => {
				const nameBuf = encodeName(answer.name);
				const meta = Buffer.alloc(10);
				meta.writeUInt16BE(answer.type, 0);
				meta.writeUInt16BE(answer.classCode, 2);
				meta.writeUInt32BE(answer.ttl, 4);
				meta.writeUInt16BE(answer.data.length, 8);
				return Buffer.concat([nameBuf, meta, answer.data]);
			}),
		);
	}
}

export default DNSAnswer;
