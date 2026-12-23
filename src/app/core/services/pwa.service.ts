import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

@Injectable({ providedIn: "root" })
export class PwaService {
	private deferredPrompt: BeforeInstallPromptEvent | null = null;

	readonly canInstall$ = new BehaviorSubject<boolean>(false);

	constructor() {
		window.addEventListener("beforeinstallprompt", (e) => {
			e.preventDefault();
			this.deferredPrompt = e as BeforeInstallPromptEvent;
			this.canInstall$.next(true);
		});
		window.addEventListener("appinstalled", () => {
			this.deferredPrompt = null;
			this.canInstall$.next(false);
		});
	}

	async install(): Promise<void> {
		if (!this.deferredPrompt) return;
		this.deferredPrompt.prompt();
		await this.deferredPrompt.userChoice;
		this.deferredPrompt = null;
		this.canInstall$.next(false);
	}
}

interface BeforeInstallPromptEvent extends Event {
	prompt(): void;
	userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
