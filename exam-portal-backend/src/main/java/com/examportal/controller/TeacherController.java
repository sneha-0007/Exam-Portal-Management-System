package com.examportal.controller;

import com.examportal.entity.Exam;
import com.examportal.entity.Teacher;
import com.examportal.repository.ExamRepository;
import com.examportal.repository.TeacherRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/teachers")
@CrossOrigin("*")
public class TeacherController {

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private ExamRepository examRepository;

    @PostMapping
    public Teacher addTeacher(@RequestBody Teacher teacher) {
        return teacherRepository.save(teacher);
    }

    @GetMapping
    public List<Teacher> getAllTeachers() {
        return teacherRepository.findAll();
    }

    @GetMapping("/{id}")
    public Teacher getTeacherById(@PathVariable Integer id) {
        return teacherRepository.findById(id).orElse(null);
    }

    @PutMapping("/{id}")
    public Teacher updateTeacher(@PathVariable Integer id, @RequestBody Teacher updatedTeacher) {
        Teacher teacher = teacherRepository.findById(id).orElse(null);

        if (teacher != null) {
            teacher.setFullName(updatedTeacher.getFullName());
            teacher.setSubjectName(updatedTeacher.getSubjectName());
            teacher.setEmail(updatedTeacher.getEmail());
            return teacherRepository.save(teacher);
        }

        return null;
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteTeacher(@PathVariable Integer id) {
        try {
            Optional<Teacher> teacherOptional = teacherRepository.findById(id);

            if (teacherOptional.isEmpty()) {
                return ResponseEntity.badRequest().body("Teacher not found");
            }

            List<Exam> exams = examRepository.findAll();

            for (Exam exam : exams) {
                if (exam.getTeacher() != null && exam.getTeacher().getId().equals(id)) {
                    exam.setTeacher(null);
                    examRepository.save(exam);
                }
            }

            teacherRepository.deleteById(id);

            return ResponseEntity.ok("Teacher deleted successfully");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Unable to delete teacher");
        }
    }
}