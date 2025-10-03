package com.quiz.service;

import com.quiz.dto.QuestionDTO;
import com.quiz.dto.QuestionOptionDTO;
import com.quiz.dto.QuizDTO;
import com.quiz.entity.Admin;
import com.quiz.enums.QuestionType;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

@Service
public class ExcelService {

    @Autowired
    private QuizService quizService;

    public List<QuestionDTO> importQuestionsFromExcel(MultipartFile file) throws IOException {
        List<QuestionDTO> questions = new ArrayList<>();
        
        Workbook workbook = new XSSFWorkbook(file.getInputStream());
        Sheet sheet = workbook.getSheetAt(0);
        
        Iterator<Row> rowIterator = sheet.iterator();
        
        // Skip header row
        if (rowIterator.hasNext()) {
            rowIterator.next();
        }
        
        while (rowIterator.hasNext()) {
            Row row = rowIterator.next();
            
            if (isRowEmpty(row)) {
                continue;
            }
            
            QuestionDTO question = new QuestionDTO();
            
            // Column 0: Question Text
            Cell questionTextCell = row.getCell(0);
            if (questionTextCell != null) {
                question.setQuestionText(getCellValueAsString(questionTextCell));
            }
            
            // Column 1: Question Type
            Cell questionTypeCell = row.getCell(1);
            if (questionTypeCell != null) {
                String typeStr = getCellValueAsString(questionTypeCell).toUpperCase();
                try {
                    QuestionType questionType = QuestionType.valueOf(typeStr.replace(" ", "_"));
                    question.setQuestionType(questionType);
                } catch (IllegalArgumentException e) {
                    // Default to SINGLE_CORRECT if type is not recognized
                    question.setQuestionType(QuestionType.SINGLE_CORRECT);
                }
            }
            
            // Column 2: Points
            Cell pointsCell = row.getCell(2);
            if (pointsCell != null) {
                question.setPoints(getCellValueAsDouble(pointsCell));
            } else {
                question.setPoints(1.0);
            }
            
            // Column 3: Explanation
            Cell explanationCell = row.getCell(3);
            if (explanationCell != null) {
                question.setExplanation(getCellValueAsString(explanationCell));
            }
            
            // Options (Columns 4-7: Option Text, Columns 8-11: Is Correct)
            List<QuestionOptionDTO> options = new ArrayList<>();
            for (int i = 0; i < 4; i++) {
                Cell optionTextCell = row.getCell(4 + i);
                Cell isCorrectCell = row.getCell(8 + i);
                
                if (optionTextCell != null && !getCellValueAsString(optionTextCell).trim().isEmpty()) {
                    QuestionOptionDTO option = new QuestionOptionDTO();
                    option.setOptionText(getCellValueAsString(optionTextCell));
                    option.setOptionOrder(i + 1);
                    
                    boolean isCorrect = false;
                    if (isCorrectCell != null) {
                        String correctValue = getCellValueAsString(isCorrectCell).toLowerCase();
                        isCorrect = "true".equals(correctValue) || "yes".equals(correctValue) || "1".equals(correctValue);
                    }
                    option.setIsCorrect(isCorrect);
                    options.add(option);
                }
            }
            
            question.setOptions(options);
            questions.add(question);
        }
        
        workbook.close();
        return questions;
    }

    public void bulkImportQuestions(Long quizId, MultipartFile file, Admin admin) throws IOException {
        List<QuestionDTO> questions = importQuestionsFromExcel(file);
        
        for (QuestionDTO questionDTO : questions) {
            quizService.addQuestion(quizId, questionDTO, admin);
        }
    }

    public byte[] exportQuizToExcel(Long quizId, Admin admin) throws IOException {
        QuizDTO quiz = quizService.getQuizById(quizId, admin);
        
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Questions");
        
        // Create header row
        Row headerRow = sheet.createRow(0);
        String[] headers = {
            "Question Text", "Question Type", "Points", "Explanation",
            "Option 1", "Option 2", "Option 3", "Option 4",
            "Option 1 Correct", "Option 2 Correct", "Option 3 Correct", "Option 4 Correct"
        };
        
        for (int i = 0; i < headers.length; i++) {
            Cell cell = headerRow.createCell(i);
            cell.setCellValue(headers[i]);
            
            // Style header cells
            CellStyle headerStyle = workbook.createCellStyle();
            Font font = workbook.createFont();
            font.setBold(true);
            headerStyle.setFont(font);
            cell.setCellStyle(headerStyle);
        }
        
        // Add question data
        int rowNum = 1;
        if (quiz.getQuestions() != null) {
            for (QuestionDTO question : quiz.getQuestions()) {
                Row row = sheet.createRow(rowNum++);
                
                row.createCell(0).setCellValue(question.getQuestionText());
                row.createCell(1).setCellValue(question.getQuestionType().name());
                row.createCell(2).setCellValue(question.getPoints());
                row.createCell(3).setCellValue(question.getExplanation() != null ? question.getExplanation() : "");
                
                // Add options
                if (question.getOptions() != null) {
                    for (int i = 0; i < Math.min(4, question.getOptions().size()); i++) {
                        QuestionOptionDTO option = question.getOptions().get(i);
                        row.createCell(4 + i).setCellValue(option.getOptionText());
                        row.createCell(8 + i).setCellValue(option.getIsCorrect() != null ? option.getIsCorrect() : false);
                    }
                }
            }
        }
        
        // Auto-size columns
        for (int i = 0; i < headers.length; i++) {
            sheet.autoSizeColumn(i);
        }
        
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        workbook.write(outputStream);
        workbook.close();
        
        return outputStream.toByteArray();
    }

    public byte[] generateExcelTemplate() throws IOException {
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Question Template");
        
        // Create header row
        Row headerRow = sheet.createRow(0);
        String[] headers = {
            "Question Text", "Question Type", "Points", "Explanation",
            "Option 1", "Option 2", "Option 3", "Option 4",
            "Option 1 Correct", "Option 2 Correct", "Option 3 Correct", "Option 4 Correct"
        };
        
        CellStyle headerStyle = workbook.createCellStyle();
        Font font = workbook.createFont();
        font.setBold(true);
        headerStyle.setFont(font);
        
        for (int i = 0; i < headers.length; i++) {
            Cell cell = headerRow.createCell(i);
            cell.setCellValue(headers[i]);
            cell.setCellStyle(headerStyle);
        }
        
        // Add sample data
        Row sampleRow = sheet.createRow(1);
        sampleRow.createCell(0).setCellValue("What is the capital of France?");
        sampleRow.createCell(1).setCellValue("SINGLE_CORRECT");
        sampleRow.createCell(2).setCellValue(1.0);
        sampleRow.createCell(3).setCellValue("This is a basic geography question.");
        sampleRow.createCell(4).setCellValue("Paris");
        sampleRow.createCell(5).setCellValue("London");
        sampleRow.createCell(6).setCellValue("Berlin");
        sampleRow.createCell(7).setCellValue("Madrid");
        sampleRow.createCell(8).setCellValue(true);
        sampleRow.createCell(9).setCellValue(false);
        sampleRow.createCell(10).setCellValue(false);
        sampleRow.createCell(11).setCellValue(false);
        
        // Add instructions sheet
        Sheet instructionsSheet = workbook.createSheet("Instructions");
        Row instruction1 = instructionsSheet.createRow(0);
        instruction1.createCell(0).setCellValue("Excel Import Instructions:");
        
        String[] instructions = {
            "1. Question Text: Enter the question text in this column",
            "2. Question Type: Use one of: SINGLE_CORRECT, MULTIPLE_CORRECT, TRUE_FALSE, SUBJECTIVE",
            "3. Points: Enter the points for this question (default: 1.0)",
            "4. Explanation: Optional explanation for the question",
            "5. Options 1-4: Enter option text (leave empty if not needed)",
            "6. Option Correct columns: Enter TRUE/FALSE or YES/NO or 1/0 to mark correct options",
            "7. For TRUE_FALSE questions, use only Option 1 and Option 2 with 'True' and 'False'",
            "8. For SUBJECTIVE questions, you can leave all option columns empty",
            "9. Save the file as .xlsx format before importing"
        };
        
        for (int i = 0; i < instructions.length; i++) {
            Row row = instructionsSheet.createRow(i + 2);
            row.createCell(0).setCellValue(instructions[i]);
        }
        
        // Auto-size columns
        for (int i = 0; i < headers.length; i++) {
            sheet.autoSizeColumn(i);
        }
        instructionsSheet.autoSizeColumn(0);
        
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        workbook.write(outputStream);
        workbook.close();
        
        return outputStream.toByteArray();
    }

    private String getCellValueAsString(Cell cell) {
        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue();
            case NUMERIC:
                return String.valueOf((int) cell.getNumericCellValue());
            case BOOLEAN:
                return String.valueOf(cell.getBooleanCellValue());
            case FORMULA:
                return cell.getCellFormula();
            default:
                return "";
        }
    }

    private Double getCellValueAsDouble(Cell cell) {
        switch (cell.getCellType()) {
            case NUMERIC:
                return cell.getNumericCellValue();
            case STRING:
                try {
                    return Double.parseDouble(cell.getStringCellValue());
                } catch (NumberFormatException e) {
                    return 1.0;
                }
            default:
                return 1.0;
        }
    }

    private boolean isRowEmpty(Row row) {
        if (row == null) {
            return true;
        }
        
        for (int cellNum = row.getFirstCellNum(); cellNum < row.getLastCellNum(); cellNum++) {
            Cell cell = row.getCell(cellNum);
            if (cell != null && cell.getCellType() != CellType.BLANK && 
                !getCellValueAsString(cell).trim().isEmpty()) {
                return false;
            }
        }
        return true;
    }
}
