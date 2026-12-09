export function esIdPositivo(id) {
    return (
        /^[1-9]\d*$/.test(String(id)) &&
        Number.isInteger(Number(id)) &&
        Number(id) <= 2147483647
    );
}
