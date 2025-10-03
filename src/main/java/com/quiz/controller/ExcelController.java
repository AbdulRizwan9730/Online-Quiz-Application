package com.quiz.controller;

import com.quiz.entity.Admin;
import com.quiz.service.AdminService;
import com.quiz.service.ExcelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/admin/excel")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ExcelController {

    @Autowired
    private ExcelService excelService;

    @Autowired
    private AdminService adminService;

    private Admin getCurrentAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        return adminService.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
    }

    @PostMapping("/import/{quizId}")
    public ResponseEntity<?> importQuestions(@PathVariable Long quizId,
                                           @RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("Please select a file to import");
            }

            if (!file.getOriginalFilename().endsWith(".xlsx") && !file.getOriginalFilename().endsWith(".xls")) {
                return ResponseEntity.badRequest().body("Please upload an Excel file (.xlsx or .xls)");
            }

            Admin admin = getCurrentAdmin();
            excelService.bulkImportQuestions(quizId, file, admin);
            
            return ResponseEntity.ok("Questions imported successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error importing questions: " + e.getMessage());
        }
    }

    @GetMapping("/export/{quizId}")
    public ResponseEntity<byte[]> exportQuiz(@PathVariable Long quizId) {
        try {
            Admin admin = getCurrentAdmin();
            byte[] excelData = excelService.exportQuizToExcel(quizId, admin);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "quiz_" + quizId + ".xlsx");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(excelData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(("Error exporting quiz: " + e.getMessage()).getBytes());
        }
    }

    @GetMapping("/template")
    public ResponseEntity<byte[]> downloadTemplate() {
        try {
            byte[] templateData = excelService.generateExcelTemplate();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "quiz_template.xlsx");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(templateData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(("Error generating template: " + e.getMessage()).getBytes());
        }
    }
}
