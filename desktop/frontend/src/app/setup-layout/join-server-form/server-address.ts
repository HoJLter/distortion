// Ordox connects over HTTPS on port 443. Store only the host.
export function serverAddress(input: string): string | null {
    const address = input.trim().replace(/^https:\/\//i, '').replace(/\/$/, '');
    if (!address || /[\s\\/?#@%]/.test(address)) return null;

    const host = address.replace(/:443$/, '');
    if (host.includes(':') && !/^\[[0-9a-f:.]+\]$/i.test(host)) return null;

    try {
        const hostname = new URL('https://' + host).hostname;
        if (hostname.startsWith('[')) return hostname;
        // Reject the URL parser's shorthand, hexadecimal and octal IPv4 forms.
        if (/^[\d.]+$/.test(hostname)) return hostname === host ? hostname : null;
        const label = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
        return hostname.length <= 253 && hostname.split('.').every(part => label.test(part))
            ? hostname : null;
    } catch {
        return null;
    }
}
