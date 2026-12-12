
package com.gadgethub.config;

import com.gadgethub.entity.Category;
import com.gadgethub.entity.Product;
import com.gadgethub.repository.CategoryRepository;
import com.gadgethub.repository.ProductRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedDatabase(
            CategoryRepository categoryRepository,
            ProductRepository productRepository) {

        return args -> {

            // Create categories if they don't exist
            Category computers = getOrCreateCategory(categoryRepository, "Computers");
            Category audio = getOrCreateCategory(categoryRepository, "Audio");
            Category keyboards = getOrCreateCategory(categoryRepository, "Keyboards & Mice");
            Category accessories = getOrCreateCategory(categoryRepository, "Accessories");

            // Seed products only when the product table is empty
            if (productRepository.count() == 0) {

                List<Product> products = List.of(

                    new Product(
                        "NovaBook 15 Laptop",
                        "Powerful laptop for productivity and everyday computing.",
                        new BigDecimal("45990.00"),
                        "/images/products/novabook-15.jpg",
                        computers
                    ),

                    new Product(
                        "AeroBook 14 Laptop",
                        "Lightweight laptop designed for students and professionals.",
                        new BigDecimal("32990.00"),
                        "/images/products/aerobook-14.jpg",
                        computers
                    ),

                    new Product(
                        "Sonic Wireless Headphones",
                        "Wireless headphones with immersive sound quality.",
                        new BigDecimal("4490.00"),
                        "/images/products/sonic-headphones.jpg",
                        audio
                    ),

                    new Product(
                        "Pulse Bluetooth Headphones",
                        "Comfortable Bluetooth headphones for everyday listening.",
                        new BigDecimal("2799.00"),
                        "/images/products/pulse-headphones.jpg",
                        audio
                    ),

                    new Product(
                        "ProType Mechanical Keyboard",
                        "Mechanical keyboard designed for precise typing.",
                        new BigDecimal("3299.00"),
                        "/images/products/protype-keyboard.jpg",
                        keyboards
                    ),

                    new Product(
                        "ClickPro Wireless Mouse",
                        "Compact wireless mouse for work and everyday use.",
                        new BigDecimal("899.00"),
                        "/images/products/clickpro-mouse.jpg",
                        keyboards
                    ),

                    new Product(
                        "SwiftCharge USB-C Charger",
                        "Fast USB-C charger for compatible electronic devices.",
                        new BigDecimal("1499.00"),
                        "/images/products/swiftcharge-charger.jpg",
                        accessories
                    ),

                    new Product(
                        "FitPulse Smartwatch",
                        "Smartwatch with fitness and everyday activity features.",
                        new BigDecimal("2499.00"),
                        "/images/products/fitpulse-watch.jpg",
                        accessories
                    )
                );

                productRepository.saveAll(products);

                System.out.println("GadgetHub products seeded successfully!");
            }
        };
    }

    private Category getOrCreateCategory(
            CategoryRepository repository, String name) {

        return repository.findByName(name)
                .orElseGet(() -> repository.save(new Category(name)));
    }
}
