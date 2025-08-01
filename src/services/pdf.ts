
'use client';

import jsPDF from 'jspdf';
import { AmiriFont } from './Amiri-Regular'; // Import the custom font
import type { QuizWithContext } from './curriculum';
import type { Question } from './questions';

export const exportQuizToPdf = async (quiz: QuizWithContext, questions: Question[]) => {
    const doc = new jsPDF();

    // Add the Amiri font to jsPDF
    doc.addFileToVFS('Amiri-Regular.ttf', AmiriFont);
    doc.addFont('Amiri-Regular.ttf', 'Amiri', 'normal');
    doc.setFont('Amiri');

    // --- Helpers ---
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;
    let cursorY = margin;

    const splitText = (text: string, maxWidth: number): string[] => {
      return doc.splitTextToSize(text, maxWidth);
    };

    // --- Header ---
    const teacherName = 'دكتور مينا سعد';
    const timeText = `الزمن: ${quiz.timing?.totalTime ?? 'غير محدد'} دقيقة`;
    
    doc.setFontSize(12);
    doc.text(teacherName, pageWidth - margin, cursorY, { align: 'right' });
    doc.text(timeText, margin, cursorY, { align: 'left' });
    
    cursorY += 10;

    doc.setFontSize(18);
    doc.text(quiz.title, pageWidth / 2, cursorY, { align: 'center' });
    
    cursorY += 10;
    doc.setLineWidth(0.5);
    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 15;

    // --- Questions ---
    doc.setFontSize(14);
    
    for (const [index, question] of questions.entries()) {
        const questionNumber = index + 1;
        const questionText = `${questionNumber}- ${question.text}`;

        // Check if there's enough space for the question
        // This is a simple check, a more robust solution would calculate the exact height
        if (cursorY > pageHeight - 40) {
            doc.addPage();
            cursorY = margin;
        }

        const questionLines = splitText(questionText, pageWidth - margin * 2);
        
        // jsPDF doesn't handle RTL well with text(), so we manually align
        for (const line of questionLines) {
            doc.text(line, pageWidth - margin, cursorY, { align: 'right', lang: 'ar' });
            cursorY += 8;
        }

        cursorY += 5; // Space between question and choices

        // --- Choices ---
        const choices = ['أ', 'ب', 'ج', 'د'];
        question.choices.forEach((choice, choiceIndex) => {
            if (choice.type === 'text') {
                const choiceText = `${choices[choiceIndex]}) ${choice.value}`;
                const choiceLines = splitText(choiceText, pageWidth - margin * 2 - 10);
                for(const line of choiceLines) {
                    doc.text(line, pageWidth - margin - 10, cursorY, { align: 'right', lang: 'ar' });
                    cursorY += 8;
                }
            }
            // Image choices are complex and not supported in this basic export yet.
            // A placeholder could be added.
            if(choice.type === 'image') {
                 doc.text(`${choices[choiceIndex]}) [صورة]`, pageWidth - margin - 10, cursorY, { align: 'right', lang: 'ar' });
                 cursorY += 8;
            }
        });

        cursorY += 10; // Space between questions
    }
    
    // --- Save ---
    doc.save(`${quiz.title.replace(/ /g, '_')}.pdf`);
};
