import jsPDF from 'jspdf';


export const downloadBillPDF = async (bill, patientName, doctorName) => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();

  // Header
  pdf.setFillColor(37, 99, 235);
  pdf.rect(0, 0, pageWidth, 40, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(22);
  pdf.setFont('helvetica', 'bold');
  pdf.text('HMS Portal', 20, 18);
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Hospital Management System', 20, 27);
  pdf.text('Bill Receipt', 20, 35);

  // Bill ID and Date
  pdf.setTextColor(50, 50, 50);
  pdf.setFontSize(11);
  pdf.text(`Bill ID: #${bill.id}`, pageWidth - 60, 50);
  pdf.text(`Date: ${new Date(bill.created_at).toLocaleDateString('en-IN')}`, pageWidth - 60, 58);

  // Patient & Doctor Info
  pdf.setFillColor(240, 244, 248);
  pdf.rect(15, 48, pageWidth - 30, 30, 'F');
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(37, 99, 235);
  pdf.text('Patient Details', 20, 58);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(50, 50, 50);
  pdf.text(`Name: ${patientName}`, 20, 65);
  pdf.text(`Doctor: Dr. ${doctorName}`, 20, 72);
  pdf.text(`Appointment: ${new Date(bill.appointment_date).toLocaleDateString('en-IN')}`, 110, 65);
  pdf.text(`Status: ${bill.status.toUpperCase()}`, 110, 72);

  // Divider
  pdf.setDrawColor(200, 200, 200);
  pdf.line(15, 85, pageWidth - 15, 85);

  // Bill Table Header
  pdf.setFillColor(37, 99, 235);
  pdf.rect(15, 88, pageWidth - 30, 10, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.text('Description', 20, 95);
  pdf.text('Amount', pageWidth - 45, 95);

  // Bill Rows
  const rows = [
    { label: 'Consultation Fee', value: bill.consultation_fee },
    { label: 'Medicine Charges', value: bill.medicine_charges },
    { label: 'Lab Charges', value: bill.lab_charges },
  ];

  let y = 108;
  rows.forEach((row, i) => {
    if (i % 2 === 0) {
      pdf.setFillColor(248, 250, 252);
      pdf.rect(15, y - 6, pageWidth - 30, 10, 'F');
    }
    pdf.setTextColor(50, 50, 50);
    pdf.setFont('helvetica', 'normal');
    pdf.text(row.label, 20, y);
    pdf.text(`Rs. ${parseFloat(row.value).toFixed(2)}`, pageWidth - 45, y);
    y += 12;
  });

  // Total
  pdf.setFillColor(37, 99, 235);
  pdf.rect(15, y - 4, pageWidth - 30, 12, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  pdf.text('Total Amount', 20, y + 4);
  pdf.text(`Rs. ${parseFloat(bill.total_amount).toFixed(2)}`, pageWidth - 45, y + 4);

  // Payment Status
  y += 20;
  pdf.setFontSize(11);
  if (bill.status === 'paid') {
    pdf.setTextColor(16, 185, 129);
    pdf.text('PAYMENT RECEIVED ✓', 20, y);
  } else {
    pdf.setTextColor(239, 68, 68);
    pdf.text('PAYMENT PENDING', 20, y);
  }

  // Footer
  pdf.setTextColor(150, 150, 150);
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.text('This is a computer generated bill. No signature required.', 20, 270);
  pdf.text('HMS Portal — Hospital Management System', 20, 276);

  pdf.save(`Bill_${patientName}_${bill.id}.pdf`);
};