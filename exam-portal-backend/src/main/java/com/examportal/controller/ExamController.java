package com.examportal.controller;

import com.examportal.entity.Exam;
import com.examportal.repository.ExamRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.examportal.entity.Teacher;
import com.examportal.repository.TeacherRepository;

import java.util.List;

@RestController
@RequestMapping("/exams")
@CrossOrigin("*")
public class ExamController {

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private ExamRepository examRepository;

    @PostMapping
    public Exam addExam(@RequestBody Exam exam) {
        if (exam.getTeacher() != null) {
            Teacher teacher = teacherRepository
                    .findById(exam.getTeacher().getId())
                    .orElse(null);
            exam.setTeacher(teacher);
        } else {
            exam.setTeacher(null);
        }

        return examRepository.save(exam);
    }
    
    @GetMapping
    public List<Exam> getAllExams() {
        return examRepository.findAll();
    }

    @GetMapping("/{id}")
    public Exam getExamById(@PathVariable Integer id) {
        return examRepository.findById(id).orElse(null);
    }

    @PutMapping("/{id}")
    public Exam updateExam(@PathVariable Integer id, @RequestBody Exam updatedExam) {
        Exam exam = examRepository.findById(id).orElse(null);

        if (exam != null) {
            exam.setExamName(updatedExam.getExamName());
            exam.setExamType(updatedExam.getExamType());
            exam.setClassName(updatedExam.getClassName());
            exam.setExamDate(updatedExam.getExamDate());

            if (updatedExam.getTeacher() != null) {
                Teacher teacher = teacherRepository
                        .findById(updatedExam.getTeacher().getId())
                        .orElse(null);
                exam.setTeacher(teacher);
            } else {
                exam.setTeacher(null);
            }

            return examRepository.save(exam);
        }

        return null;
    }

    @DeleteMapping("/{id}")
    public String deleteExam(@PathVariable Integer id) {
        examRepository.deleteById(id);
        return "Exam deleted successfully";
    }
}