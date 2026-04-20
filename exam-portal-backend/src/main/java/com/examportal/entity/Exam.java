package com.examportal.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import com.examportal.entity.Teacher;

@Entity
@Table(name = "exams")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Exam {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @NotBlank(message = "Exam name is required")
    @Column(name = "exam_name", nullable = false)
    private String examName;

    @NotBlank(message = "Exam type is required")
    @Column(name = "exam_type", nullable = false)
    private String examType;

    @NotBlank(message = "Class name is required")
    @Column(name = "class_name", nullable = false)
    private String className;

    @Column(name = "exam_date", nullable = false)
    private LocalDate examDate;

    @ManyToOne
    @JoinColumn(name = "teacher_id")
    private Teacher teacher;
}