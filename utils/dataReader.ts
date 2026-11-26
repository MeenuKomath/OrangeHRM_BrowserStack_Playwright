import * as XLSX from 'xlsx';
import path from 'path';

export interface EmployeeRecord {
    FirstName: string;
    LastName: string;
    UserRole: 'Admin' | 'ESS';
    UserName: string;
    Password: string;
}

export interface LeaveRecord {
    EmployeeName?: string;
    LeaveType: string;
    LeaveDate?: string;
}

export function readTestData<T>(fileName: string, sheetName?: string): T[] {
    const filePath = path.resolve(__dirname, '..', 'test-data', fileName);
    const workbook = XLSX.readFile(filePath, { cellDates: false });
    const targetSheet = sheetName || workbook.SheetNames[0];
    const worksheet = workbook.Sheets[targetSheet];

    if (!worksheet) {
        throw new Error(`Sheet "${targetSheet}" not found in ${fileName}`);
    }

    // raw: false keeps formatted cell strings (e.g., "12-12-2026") instead of Excel serial numbers
    return XLSX.utils.sheet_to_json<T>(worksheet, { defval: '', raw: false });
}
