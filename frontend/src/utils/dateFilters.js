import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';

// Get today's date range
export const getTodayRange = () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return { startDate: today, endDate: today };
};

// Get this week's date range
export const getWeekRange = () => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
    const end = endOfWeek(new Date(), { weekStartsOn: 1 });
    return {
        startDate: format(start, 'yyyy-MM-dd'),
        endDate: format(end, 'yyyy-MM-dd')
    };
};

// Get this month's date range
export const getMonthRange = () => {
    const start = startOfMonth(new Date());
    const end = endOfMonth(new Date());
    return {
        startDate: format(start, 'yyyy-MM-dd'),
        endDate: format(end, 'yyyy-MM-dd')
    };
};

// Format date for display
export const formatDate = (date) => {
    if (!date) return '';
    return format(new Date(date), 'dd/MM/yyyy');
};

// Format date for input
export const formatDateForInput = (date) => {
    if (!date) return format(new Date(), 'yyyy-MM-dd');
    return format(new Date(date), 'yyyy-MM-dd');
};
