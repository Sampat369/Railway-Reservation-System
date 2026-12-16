package com.railway.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Entity
@Table(
    name = "passenger",
    uniqueConstraints = @UniqueConstraint(name = "uk_passenger_email", columnNames = "email")
)
public class Passenger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "passenger_id")
    private Long passengerId;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    @Column(name = "middle_name", length = 100)
    private String middleName;

    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    @Column(name = "date_of_birth", nullable = false)
    private LocalDate dateOfBirth;

    @Column(name = "gender", nullable = false, length = 20)
    private String gender;

    @Column(name = "email", nullable = false, length = 150)
    private String email;

    @Embedded
    private Address address = new Address();

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(
        name = "passenger_phone",
        joinColumns = @JoinColumn(
            name = "passenger_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_passenger_phone_passenger")
        )
    )
    @Column(name = "phone_number", nullable = false, length = 20)
    private Set<String> phones = new LinkedHashSet<>();

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(
        name = "passenger_language",
        joinColumns = @JoinColumn(
            name = "passenger_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_passenger_language_passenger")
        )
    )
    @Column(name = "language_name", nullable = false, length = 60)
    private Set<String> languages = new LinkedHashSet<>();

    @OneToMany(mappedBy = "passenger", fetch = FetchType.LAZY)
    private List<Booking> bookings = new ArrayList<>();

    public Passenger() {
    }

    /**
     * Dynamically calculates passenger age from Date_of_Birth without persisting Passenger_Age.
     */
    @Transient
    public Integer getCalculatedAge() {
        if (dateOfBirth == null) {
            return null;
        }
        LocalDate today = LocalDate.now();
        if (dateOfBirth.isAfter(today)) {
            return 0;
        }
        return Period.between(dateOfBirth, today).getYears();
    }

    @Transient
    public String getFullName() {
        StringBuilder sb = new StringBuilder();
        if (firstName != null && !firstName.isBlank()) {
            sb.append(firstName.trim());
        }
        if (middleName != null && !middleName.isBlank()) {
            if (!sb.isEmpty()) sb.append(' ');
            sb.append(middleName.trim());
        }
        if (lastName != null && !lastName.isBlank()) {
            if (!sb.isEmpty()) sb.append(' ');
            sb.append(lastName.trim());
        }
        return sb.toString();
    }

    public Long getPassengerId() {
        return passengerId;
    }

    public void setPassengerId(Long passengerId) {
        this.passengerId = passengerId;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getMiddleName() {
        return middleName;
    }

    public void setMiddleName(String middleName) {
        this.middleName = middleName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Address getAddress() {
        return address;
    }

    public void setAddress(Address address) {
        this.address = address;
    }

    public Set<String> getPhones() {
        return phones;
    }

    public void setPhones(Set<String> phones) {
        this.phones = phones;
    }

    public Set<String> getLanguages() {
        return languages;
    }

    public void setLanguages(Set<String> languages) {
        this.languages = languages;
    }

    public List<Booking> getBookings() {
        return bookings;
    }

    public void setBookings(List<Booking> bookings) {
        this.bookings = bookings;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Passenger other)) return false;
        return passengerId != null && Objects.equals(passengerId, other.passengerId);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
