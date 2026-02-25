import html2canvas from 'html2canvas';

export const downloadInvoiceAsImage = async (elementId, fileName = 'invoice') => {
    try {
        const element = document.getElementById(elementId);
        if (!element) {
            throw new Error('Invoice element not found');
        }

        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        });

        // Convert canvas to blob
        canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${fileName}.jpg`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }, 'image/jpeg', 0.95);

        return true;
    } catch (error) {
        console.error('Error generating invoice image:', error);
        throw error;
    }
};
