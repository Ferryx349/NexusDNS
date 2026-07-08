import * as net from "net";
import { DNSAnswer } from "./dns/answer";
import { DNSHeader, ResponseCode } from "./dns/header";
import { DNSQuestion, DNSType } from "./dns/question";
import { lookup, zoneHas } from "./dns/zone";

const HOST = process.env.HOST ?? "127.0.0.1";
const PORT = Number(process.env.PORT ?? 2053);
const TTL = 300;

function buildResponse(data: Buffer): Buffer | null {
	if (data.length < 12) return null;

	const req = DNSHeader.read(data);
	if (req.qdcount < 1) return null;

	const { question, nextOffset } = DNSQuestion.read(data, 12);
	const questionBytes = data.subarray(12, nextOffset);

	const inZone = zoneHas(question.name);
	const ip = lookup(question.name, question.type);
	const answers =
		ip && question.type === DNSType.A
			? [DNSAnswer.aRecord(question.name, ip, TTL)]
			: [];

	const rcode = !inZone ? ResponseCode.NX_DOMAIN : ResponseCode.NO_ERROR;

	return Buffer.concat([
		DNSHeader.write({
			id: req.id,
			qr: 1,
			opcode: req.opcode,
			aa: inZone ? 1 : 0,
			tc: 0,
			rd: req.rd,
			ra: 0,
			z: 0,
			rcode,
			qdcount: 1,
			ancount: answers.length,
			nscount: 0,
			arcount: 0,
		}),
		questionBytes,
		DNSAnswer.write(answers),
	]);
}

function handleConnection(socket: net.Socket) {
	let buffer = Buffer.alloc(0);
	const peer = `${socket.remoteAddress}:${socket.remotePort}`;

	socket.on("data", (chunk) => {
		try {
			buffer = Buffer.concat([buffer, chunk]);

			while (buffer.length >= 2) {
				const length = buffer.readUInt16BE(0);
				if (buffer.length < 2 + length) return;

				const data = buffer.subarray(2, 2 + length);
				buffer = buffer.subarray(2 + length);

				const response = buildResponse(data);
				if (!response) continue;

				const out = Buffer.alloc(2 + response.length);
				out.writeUInt16BE(response.length, 0);
				response.copy(out, 2);
				socket.write(out);

				const { question } = DNSQuestion.read(data, 12);
				const ip = lookup(question.name, question.type);
				const rcode = zoneHas(question.name)
					? ResponseCode.NO_ERROR
					: ResponseCode.NX_DOMAIN;
				console.log(
					`[${peer}] ${question.name} ${DNSType[question.type]} -> ${ip ?? ResponseCode[rcode]}`,
				);
			}
		} catch (e) {
			console.error(`[${peer}] Error: ${e}`);
		}
	});
}

const server = net.createServer(handleConnection);
server.listen(PORT, HOST, () => {
	console.log(`Authoritative DNS server running on tcp://${HOST}:${PORT}`);
});
