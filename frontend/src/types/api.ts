export interface SignupPayload {
	name: string;
	email: string;
	phone?: string;
	address?: string;
}

export interface MemberCredential {
	role: "owner" | "staff" | "worker";
	memberId: string;
	password: string;
}

export interface ClinicSignupResponse {
	clinic: {
		id: string;
		name: string;
		email: string;
	};
	members: MemberCredential[];
}

export interface LoginPayload {
	clinicId: string;
	memberId: string;
	password: string;
}

export interface LoginResponse {
	message: string;
	clinic: {
		id: string;
		name: string;
	};
	member: {
		id: string;
		role: string;
		memberId: string;
	};
}
