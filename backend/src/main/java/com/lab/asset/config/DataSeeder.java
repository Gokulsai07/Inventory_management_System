package com.lab.asset.config;

import com.lab.asset.entity.Admin;
import com.lab.asset.entity.Item;
import com.lab.asset.repository.AdminRepository;
import com.lab.asset.repository.ItemRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Database seeder - runs on startup if data doesn't exist.
 * 
 * Creates:
 * - Default admin account (admin@lab.com / admin123)
 * - Sample inventory items for testing
 * 
 * IMPORTANT: Change default admin password in production!
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final AdminRepository adminRepository;
    private final ItemRepository itemRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
        AdminRepository adminRepository,
        ItemRepository itemRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.adminRepository = adminRepository;
        this.itemRepository = itemRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        seedAdmin();
        seedItems();
    }

    /** Create default admin if none exists */
    private void seedAdmin() {
        if (adminRepository.count() == 0) {
            Admin admin = new Admin(
                "Lab Administrator",
                "admin@lab.com",
                "ADMIN00001",
                passwordEncoder.encode("admin123") // BCrypt hashed
            );
            adminRepository.save(admin);
            log.info("✅ Default admin created: admin@lab.com / admin123");
        }
    }

    /** Create sample items if inventory is empty */
    private void seedItems() {
        if (itemRepository.count() == 0) {
            log.info("Seeding sample inventory items...");

            itemRepository.save(new Item("Digital Oscilloscope", "ELEC-001", Item.Category.ELECTRONICS, 8, 3));
            itemRepository.save(new Item("Function Generator", "ELEC-002", Item.Category.ELECTRONICS, 5, 2));
            itemRepository.save(new Item("Digital Multimeter", "ELEC-003", Item.Category.ELECTRONICS, 2, 5)); // LOW_STOCK
            itemRepository.save(new Item("Soldering Iron Kit", "TOOL-001", Item.Category.TOOLS, 12, 4));
            itemRepository.save(new Item("Breadboard 840 Tie", "ELEC-004", Item.Category.ELECTRONICS, 0, 10)); // OUT_OF_STOCK
            itemRepository.save(new Item("Arduino Uno R3", "COMP-001", Item.Category.COMPUTING, 15, 5));
            itemRepository.save(new Item("Raspberry Pi 4B", "COMP-002", Item.Category.COMPUTING, 6, 3));
            itemRepository.save(new Item("Safety Goggles", "SAFE-001", Item.Category.SAFETY, 20, 8));
            itemRepository.save(new Item("Resistor Kit (600pcs)", "ELEC-005", Item.Category.CONSUMABLES, 3, 5)); // LOW_STOCK
            itemRepository.save(new Item("Vernier Caliper", "MECH-001", Item.Category.MECHANICAL, 8, 3));

            log.info("✅ Sample inventory items seeded successfully");
        }
    }
}
