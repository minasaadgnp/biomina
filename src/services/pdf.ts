
'use client';

import jsPDF from 'jspdf';
import { AmiriFont } from './Amiri-Regular'; // Import the custom font
import type { QuizWithContext } from './curriculum';
import type { Question } from './questions';

const addImageToPdf = (doc: jsPDF, imageUrl: string, x: number, y: number): Promise<number> => {
    return new Promise(async (resolve) => {
        try {
            // Use fetch to get the image data as a blob, avoiding canvas taint issues.
            const response = await fetch(imageUrl);
            if (!response.ok) {
                console.error(`Failed to fetch image: ${response.statusText}`);
                resolve(0);
                return;
            }
            const blob = await response.blob();

            // Convert blob to a base64 data URL
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
                const base64data = reader.result as string;
                
                const img = new Image();
                img.src = base64data;

                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                     if (!ctx) {
                        console.error('Canvas context not found');
                        resolve(0);
                        return;
                    }

                    const maxWidth = 80;
                    const maxHeight = 80;
                    let width = img.width;
                    let height = img.height;

                    if (width > maxWidth) {
                        height *= maxWidth / width;
                        width = maxWidth;
                    }
                    if (height > maxHeight) {
                        width *= maxHeight / height;
                        height = maxHeight;
                    }

                    canvas.width = width;
                    canvas.height = height;
                    ctx.drawImage(img, 0, 0, width, height);
                    const dataUrl = canvas.toDataURL('image/jpeg');
                    doc.addImage(dataUrl, 'JPEG', x, y, width, height);
                    resolve(height);
                };

                img.onerror = (err) => {
                    console.error("Failed to load image into Image object, skipping:", imageUrl, err);
                    resolve(0);
                };
            };
            reader.onerror = (err) => {
                console.error("FileReader error:", err);
                resolve(0);
            };

        } catch (error) {
            console.error("Exception in addImageToPdf:", error);
            resolve(0);
        }
    });
};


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

    const checkPageBreak = (neededHeight: number) => {
        if (cursorY + neededHeight > pageHeight - margin) {
            doc.addPage();
            cursorY = margin;
            // Add header to new page if needed (optional)
        }
    };
    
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

        const questionLines = splitText(questionText, pageWidth - margin * 2);
        const questionHeight = questionLines.length * 8;
        
        checkPageBreak(questionHeight + (question.imageUrl ? 90 : 0) + 40); // Estimate space needed

        // Question Text
        for (const line of questionLines) {
            doc.text(line, pageWidth - margin, cursorY, { align: 'right', lang: 'ar' });
            cursorY += 8;
        }

        // Question Image
        if (question.imageUrl) {
            cursorY += 4;
            const imageHeight = await addImageToPdf(doc, question.imageUrl, margin, cursorY);
            if (imageHeight > 0) {
                cursorY += imageHeight + 4;
            } else {
                 doc.text("[فشل تحميل الصورة]", pageWidth-margin, cursorY, {align: 'right', lang: 'ar'});
                 cursorY += 8;
            }
        }

        cursorY += 5;

        // --- Choices ---
        const choices = ['أ', 'ب', 'ج', 'د'];
        for(const [choiceIndex, choice] of question.choices.entries()) {
             checkPageBreak(20);
            if (choice.type === 'text') {
                const choiceText = `${choices[choiceIndex]}) ${choice.value}`;
                const choiceLines = splitText(choiceText, pageWidth - margin * 2 - 10);
                for(const line of choiceLines) {
                    doc.text(line, pageWidth - margin - 10, cursorY, { align: 'right', lang: 'ar' });
                    cursorY += 8;
                }
            }
            if(choice.type === 'image') {
                 doc.text(`${choices[choiceIndex]}) [صورة]`, pageWidth - margin - 10, cursorY, { align: 'right', lang: 'ar' });
                 cursorY += 8;
            }
        }

        cursorY += 10;
    }
    
    // --- Save ---
    doc.save(`${quiz.title.replace(/ /g, '_')}.pdf`);
};
