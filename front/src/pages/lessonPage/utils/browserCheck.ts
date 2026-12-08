import type { SpeechRecognitionWindow } from '../types/speechRecognition';

/**
 * Browser compatibility and feature detection utilities
 */

export interface BrowserSupport {
    speechRecognition: boolean;
    speechSynthesis: boolean;
    mediaDevices: boolean;
    isSecureContext: boolean;
    browserName: string;
}

/**
 * Check browser support for all required features
 */
export function checkBrowserSupport(): BrowserSupport {
    const speechWindow = window as SpeechRecognitionWindow;
    const SR = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    // Detect browser name
    const ua = navigator.userAgent;
    let browserName = 'Unknown';
    if (ua.includes('Chrome') && !ua.includes('Edg')) browserName = 'Chrome';
    else if (ua.includes('Safari') && !ua.includes('Chrome')) browserName = 'Safari';
    else if (ua.includes('Firefox')) browserName = 'Firefox';
    else if (ua.includes('Edg')) browserName = 'Edge';

    return {
        speechRecognition: !!SR,
        speechSynthesis: !!window.speechSynthesis,
        mediaDevices: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
        isSecureContext: window.isSecureContext,
        browserName,
    };
}

/**
 * Get user-friendly error messages for missing features
 */
export function getFeatureErrorMessage(support: BrowserSupport): string | null {
    if (!support.isSecureContext) {
        return '🔒 HTTPS yoki localhost kerak! Mikrofon faqat xavfsiz ulanishlarda ishlaydi.';
    }

    if (!support.speechRecognition) {
        return `❌ ${support.browserName} brauzeringiz ovozli tanishni qo'llab-quvvatlamaydi. Chrome yoki Safari ishlatishga harakat qiling.`;
    }

    if (!support.speechSynthesis) {
        return '❌ Brauzeringiz ovozli sintezni (TTS) qo\'llab-quvvatlamaydi.';
    }

    if (!support.mediaDevices) {
        return '❌ Brauzeringiz mikrofonga kirish uchun API ni qo\'llab-quvvatlamaydi.';
    }

    return null;
}

/**
 * Show detailed browser compatibility info in console
 */
export function logBrowserInfo(): void {
    const support = checkBrowserSupport();
    console.group('🌐 Browser Compatibility Check');
    console.log('Browser:', support.browserName);
    console.log('Speech Recognition:', support.speechRecognition ? '✅' : '❌');
    console.log('Speech Synthesis:', support.speechSynthesis ? '✅' : '❌');
    console.log('Media Devices:', support.mediaDevices ? '✅' : '❌');
    console.log('Secure Context:', support.isSecureContext ? '✅ (HTTPS/localhost)' : '❌ (HTTP not allowed)');
    console.log('User Agent:', navigator.userAgent);
    console.groupEnd();
}
