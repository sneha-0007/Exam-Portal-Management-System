package com.examportal.controller;

import com.examportal.entity.Marks;
import com.examportal.repository.MarksRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/marks")
@CrossOrigin("*")
public class MarksController {

    @Autowired
    private MarksRepository marksRepository;

    @PostMapping
    public Marks addMarks(@RequestBody Marks marks) {
        return marksRepository.save(marks);
    }

    @GetMapping
    public List<Marks> getAllMarks() {
        return marksRepository.findAll();
    }

    @GetMapping("/{id}")
    public Marks getMarksById(@PathVariable Integer id) {
        return marksRepository.findById(id).orElse(null);
    }

    @PutMapping("/{id}")
    public Marks updateMarks(@PathVariable Integer id, @RequestBody Marks updatedMarks) {
        Marks marks = marksRepository.findById(id).orElse(null);

        if (marks != null) {
            marks.setStudent(updatedMarks.getStudent());
            marks.setExam(updatedMarks.getExam());
            marks.setSubjectName(updatedMarks.getSubjectName());
            marks.setMarksObtained(updatedMarks.getMarksObtained());
            marks.setTotalMarks(updatedMarks.getTotalMarks());
            return marksRepository.save(marks);
        }

        return null;
    }

    @DeleteMapping("/{id}")
    public String deleteMarks(@PathVariable Integer id) {
        marksRepository.deleteById(id);
        return "Marks deleted successfully";
    }
}