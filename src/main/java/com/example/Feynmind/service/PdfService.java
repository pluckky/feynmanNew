package com.example.Feynmind.service;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.apache.pdfbox.pdmodel.PDPage;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import org.apache.poi.xwpf.usermodel.XWPFPictureData;


import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.hwpf.HWPFDocument;
import org.apache.poi.hwpf.extractor.WordExtractor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

@Service
public class PdfService {

    // Extract images from PDF as base64 strings
    public List<String> extractImagesFromPdf(MultipartFile file) throws IOException {
        List<String> images = new ArrayList<>();
        try (PDDocument document = PDDocument.load(file.getInputStream())) {
            PDFRenderer pdfRenderer = new PDFRenderer(document);
            for (int page = 0; page < document.getNumberOfPages(); ++page) {
                BufferedImage bim = pdfRenderer.renderImageWithDPI(page, 200);
                java.io.ByteArrayOutputStream baos = new java.io.ByteArrayOutputStream();
                ImageIO.write(bim, "png", baos);
                String base64 = Base64.getEncoder().encodeToString(baos.toByteArray());
                images.add(base64);
            }
        }
        return images;
    }

    // Extract images from DOCX as base64 strings
    public List<String> extractImagesFromDocx(MultipartFile file) throws IOException {
        List<String> images = new ArrayList<>();
        try (XWPFDocument document = new XWPFDocument(file.getInputStream())) {
            for (XWPFPictureData pic : document.getAllPictures()) {
                String base64 = Base64.getEncoder().encodeToString(pic.getData());
                images.add(base64);
            }
        }
        return images;
    }

    // Extract images from DOC (not as robust, but possible for embedded images)
    public List<String> extractImagesFromDoc(MultipartFile file) throws IOException {
        // Not implemented: HWPF does not support image extraction well. Return empty list.
        return new ArrayList<>();
    }

    public String extractTextFromDocument(MultipartFile file) {
        String contentType = file.getContentType();
        
        try {
            if ("application/pdf".equals(contentType)) {
                return extractTextFromPdf(file);
            } else if ("application/vnd.openxmlformats-officedocument.wordprocessingml.document".equals(contentType) || 
                      file.getOriginalFilename().toLowerCase().endsWith(".docx")) {
                return extractTextFromDocx(file);
            } else if ("application/msword".equals(contentType) || 
                      file.getOriginalFilename().toLowerCase().endsWith(".doc")) {
                return extractTextFromDoc(file);
            } else {
                return "Error: Unsupported file type. Please upload PDF, DOC, or DOCX files.";
            }
        } catch (Exception e) {
            e.printStackTrace();
            return "Error parsing document: " + e.getMessage();
        }
    }

    private String extractTextFromPdf(MultipartFile file) throws IOException {
        try (PDDocument document = PDDocument.load(file.getInputStream())) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            
            if (text == null || text.trim().isEmpty()) {
                return "Error: No text found. This PDF might be an image scan.";
            }
            return text.trim();
        }
    }

    private String extractTextFromDocx(MultipartFile file) throws IOException {
        try (XWPFDocument document = new XWPFDocument(file.getInputStream())) {
            XWPFWordExtractor extractor = new XWPFWordExtractor(document);
            String text = extractor.getText();
            
            if (text == null || text.trim().isEmpty()) {
                return "Error: No text found in the Word document.";
            }
            return text.trim();
        }
    }

    private String extractTextFromDoc(MultipartFile file) throws IOException {
        try (HWPFDocument document = new HWPFDocument(file.getInputStream())) {
            WordExtractor extractor = new WordExtractor(document);
            String text = extractor.getText();
            
            if (text == null || text.trim().isEmpty()) {
                return "Error: No text found in the Word document.";
            }
            return text.trim();
        }
    }
}