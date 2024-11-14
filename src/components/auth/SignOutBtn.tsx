"use client";

import { Button } from "../ui/button";
import { trpc } from "@/lib/trpc/client";
import { useRouter } from "next/navigation";

export default function SignOutBtn() {
	const router = useRouter();
	const utils = trpc.useUtils();
	const { mutate: signOut, isPending } = trpc.auth.signOut.useMutation({
		onSuccess: () => {
			utils.invalidate();
			router.push("/sign-in");
		},
	});
	return (
		<Button
			onClick={() => signOut()}
			type="submit"
			disabled={isPending}
			variant={"destructive"}
			className="w-full text-left"
		>
			Sign{isPending ? "ing" : ""} out
		</Button>
	);
}
