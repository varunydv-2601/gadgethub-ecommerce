
package com.gadgethub.dto;

public class CategoryResponse {

    private Long id;
    private String name;

    // Default constructor
    public CategoryResponse() {
    }

    // Parameterized constructor
    public CategoryResponse(Long id, String name) {
        this.id = id;
        this.name = name;
    }

    // Getters
    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }
}
