import {
	ClinicSignupResponse,
	LoginPayload,
	LoginResponse,
	SignupPayload,
} from "../types/api";

declare global {
	interface Window {
		__APP_API_BASE_URL__?: string;
	}
}

const apiBaseUrl =
	(typeof window !== "undefined" && window.__APP_API_BASE_URL__) ||
	"http://localhost:3000";

type JsonLike = Record<string, unknown> | unknown[] | object | null;
type JsonRequestInit = Omit<RequestInit, "body"> & {
	body?: JsonLike | string | null;
};

async function request<T>(
	path: string,
	options: JsonRequestInit = {}
): Promise<T> {
	const { body, headers, ...rest } = options;
	const preparedBody =
		body === undefined || body === null || typeof body === "string"
			? (body as BodyInit | null | undefined)
			: JSON.stringify(body);

	const response = await fetch(`${apiBaseUrl}${path}`, {
		headers: {
			"Content-Type": "application/json",
			...headers,
		},
		body: preparedBody ?? null,
		...rest,
	});

	const payload = (await response.json().catch(() => ({}))) as
		| T
		| { message?: string };

	if (!response.ok) {
		const message =
			(payload as { message?: string }).message || "Request failed";
		throw new Error(message);
	}

	return payload as T;
}

export const signupClinic = async (payload: SignupPayload) => {
	return request<ClinicSignupResponse>("/clinic/signup", {
		method: "POST",
		body: payload,
	});
};

export const loginMember = async (payload: LoginPayload) => {
	return request<LoginResponse>("/auth/login", {
		method: "POST",
		body: payload,
	});
};
