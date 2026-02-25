// Calculate bags from KG values (count comma-separated values)
export const calculateBags = (kgValues) => {
    if (!kgValues || kgValues.trim() === '') return 0;
    return kgValues.split(',').filter(v => v.trim() !== '').length;
};

// Calculate quantity from KG values (sum of all values)
export const calculateQuantity = (kgValues) => {
    if (!kgValues || kgValues.trim() === '') return 0;
    const values = kgValues.split(',').map(v => parseFloat(v.trim())).filter(v => !isNaN(v));
    return values.reduce((sum, val) => sum + val, 0);
};

// Calculate amount (rate × quantity)
export const calculateAmount = (rate, quantity) => {
    const r = parseFloat(rate) || 0;
    const q = parseFloat(quantity) || 0;
    return r * q;
};

// Calculate subtotal from items
export const calculateSubtotal = (items) => {
    return items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
};

// Calculate total amount
export const calculateTotal = (subtotal, transportCharges, wages, oldPending) => {
    const sub = parseFloat(subtotal) || 0;
    const transport = parseFloat(transportCharges) || 0;
    const wg = parseFloat(wages) || 0;
    const pending = parseFloat(oldPending) || 0;
    return sub + transport + wg + pending;
};

// Format currency
export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(amount || 0);
};

// Format number
export const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(num || 0);
};

// Format date for display
export const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
};

// Format date for input fields (handles timezone correctly)
export const formatDateForInput = (date) => {
    if (!date) return new Date().toISOString().split('T')[0];
    const d = new Date(date);
    // Use local timezone to avoid date shifting
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};
