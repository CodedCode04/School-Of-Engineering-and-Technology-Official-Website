// A cell starting with one of these is run as a formula by Excel and Google Sheets.
const asText = (value) => {
    const text = String(value ?? '');
    return /^[=+\-@\t\r]/.test(text) && Number.isNaN(Number(text)) ? `'${text}` : text;
};

const save = (blob, name) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** Turn a list of records with the same keys into CSV text. */
export const toCsv = (records) => {
    const keys = Object.keys(records[0] || {});
    const line = (cells) => cells.map((cell) => `"${asText(cell).replace(/"/g, '""')}"`).join(',');
    return [line(keys), ...records.map((record) => line(keys.map((key) => record[key])))].join('\r\n');
};

export const exportCsv = (records, name) =>
    save(new Blob(['\uFEFF', toCsv(records)], { type: 'text/csv;charset=utf-8' }), `${name}.csv`);

export const exportXlsx = async (records, name) => {
    const { default: writeXlsxFile } = await import('write-excel-file/browser');
    const keys = Object.keys(records[0] || {});
    const cell = (value) => typeof value === 'number' ? { type: Number, value } : { type: String, value: String(value ?? '') };
    const rows = [
        keys.map((key) => ({ value: key, fontWeight: 'bold' })),
        ...records.map((record) => keys.map((key) => cell(record[key])))
    ];
    save(await writeXlsxFile(rows, { sheet: 'Students' }).toBlob(), `${name}.xlsx`);
};
